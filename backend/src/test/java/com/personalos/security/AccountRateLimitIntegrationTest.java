package com.personalos.security;

import com.personalos.user.service.AccountService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.json.JsonMapper;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Per-account API rate limit and X-Client-IP login rate limit")
class AccountRateLimitIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";
    private static final String PASSWORD = "securePassword123!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @MockitoSpyBean
    private AccountService accountService;

    private record RegisteredUser(UUID userId, String email, Cookie session) {}

    private Cookie fetchCsrfCookie() throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();
        return xsrf;
    }

    private RegisteredUser registerUser(String prefix) throws Exception {
        Cookie xsrf = fetchCsrfCookie();
        String email = prefix + "-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "%s"}
                                """.formatted(prefix, email, PASSWORD)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        UUID userId = UUID.fromString(jsonMapper.readTree(regResult.getResponse().getContentAsString()).path("id").asString());
        return new RegisteredUser(userId, email, session);
    }

    private Cookie loginNewSession(String email, String clientIpHeader) throws Exception {
        Cookie xsrf = fetchCsrfCookie();
        var req = post("/api/v1/auth/login")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"email": "%s", "password": "%s"}
                        """.formatted(email, PASSWORD));
        if (clientIpHeader != null) {
            req.header("X-Client-IP", clientIpHeader);
        }
        MvcResult res = mockMvc.perform(req)
                .andExpect(status().isOk())
                .andReturn();
        Cookie session = res.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        return session;
    }

    @Test
    @DisplayName("Should block 301st request across two sessions before controller while leaving other accounts unaffected")
    void shouldLimitAccountAcrossSessionsBeforeControllerWithoutAffectingOtherAccounts() throws Exception {
        RegisteredUser alice = registerUser("ratelimit-alice");
        RegisteredUser bob = registerUser("ratelimit-bob");
        Cookie aliceSecondSession = loginNewSession(alice.email(), "198.51.100.20");
        assertThat(aliceSecondSession.getValue()).isNotEqualTo(alice.session().getValue());

        // 150 requests on session 1 from IP A + 150 requests on session 2 from IP B = 300 shared quota
        for (int i = 0; i < 150; i++) {
            mockMvc.perform(get("/api/v1/me")
                            .cookie(alice.session())
                            .header("X-Client-IP", "203.0.113.10"))
                    .andExpect(status().isOk());
        }
        for (int i = 0; i < 150; i++) {
            mockMvc.perform(get("/api/v1/me")
                            .cookie(aliceSecondSession)
                            .header("X-Client-IP", "198.51.100.20"))
                    .andExpect(status().isOk());
        }

        // 301st request on session 1 -> 429 RATE_LIMIT_EXCEEDED with Retry-After, before hitting AccountService
        MvcResult blocked = mockMvc.perform(get("/api/v1/me")
                        .cookie(alice.session())
                        .header("X-Client-IP", "203.0.113.10"))
                .andExpect(status().isTooManyRequests())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(header().exists(HttpHeaders.RETRY_AFTER))
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"))
                .andExpect(jsonPath("$.instance").value("/api/v1/me"))
                .andReturn();
        assertThat(Long.parseLong(blocked.getResponse().getHeader(HttpHeaders.RETRY_AFTER))).isBetween(1L, 60L);

        // Session 2 of the same account is also blocked
        mockMvc.perform(get("/api/v1/me")
                        .cookie(aliceSecondSession)
                        .header("X-Client-IP", "198.51.100.20"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"));

        // Controller/service was never invoked for requests 301 and 302
        verify(accountService, times(300)).getProfile(alice.userId());

        // Second account continues working normally
        mockMvc.perform(get("/api/v1/me")
                        .cookie(bob.session())
                        .header("X-Client-IP", "203.0.113.10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(bob.email()));
    }

    @Test
    @DisplayName("Should isolate failed login limits by X-Client-IP and fall back to remoteAddr when header is missing")
    void shouldUseXClientIpForLoginRateLimitAndFallbackToRemoteAddr() throws Exception {
        RegisteredUser alice = registerUser("login-ip-alice");
        Cookie xsrf = fetchCsrfCookie();

        // 10 bad passwords from attacker's X-Client-IP (behind same proxy remoteAddr)
        for (int i = 0; i < 10; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .cookie(xsrf)
                            .header("X-XSRF-TOKEN", xsrf.getValue())
                            .header("X-Client-IP", "203.0.113.99")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "wrongPassword123!"}
                                    """.formatted(alice.email())))
                    .andExpect(status().isUnauthorized());
        }

        // Attacker's X-Client-IP is now blocked with 429
        mockMvc.perform(post("/api/v1/auth/login")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .header("X-Client-IP", "203.0.113.99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(alice.email(), PASSWORD)))
                .andExpect(status().isTooManyRequests())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(header().exists(HttpHeaders.RETRY_AFTER))
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"));

        // Owner signing in from a different X-Client-IP is NOT blocked
        mockMvc.perform(post("/api/v1/auth/login")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .header("X-Client-IP", "198.51.100.42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(alice.email(), PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(alice.email()));

        // Without X-Client-IP header -> falls back to remoteAddr
        RegisteredUser bob = registerUser("login-remote-bob");
        Cookie bobXsrf = fetchCsrfCookie();
        for (int i = 0; i < 10; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .with(request -> {
                                request.setRemoteAddr("192.0.2.50");
                                return request;
                            })
                            .cookie(bobXsrf)
                            .header("X-XSRF-TOKEN", bobXsrf.getValue())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "wrongPassword123!"}
                                    """.formatted(bob.email())))
                    .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(post("/api/v1/auth/login")
                        .with(request -> {
                            request.setRemoteAddr("192.0.2.50");
                            return request;
                        })
                        .cookie(bobXsrf)
                        .header("X-XSRF-TOKEN", bobXsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(bob.email(), PASSWORD)))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .with(request -> {
                            request.setRemoteAddr("192.0.2.51");
                            return request;
                        })
                        .cookie(bobXsrf)
                        .header("X-XSRF-TOKEN", bobXsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(bob.email(), PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(bob.email()));
    }
}
