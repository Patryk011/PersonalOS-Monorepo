package com.personalos.security;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Session cookie HMAC signing integration tests")
class SessionCookieSigningIntegrationTest {

    private static final String SESSION_COOKIE_NAME = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private record CsrfContext(Cookie cookie, String token) {}

    private CsrfContext fetchCsrf() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = result.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();
        return new CsrfContext(xsrf, xsrf.getValue());
    }

    private Cookie registerAndGetSessionCookie(String name, String email, String password) throws Exception {
        CsrfContext csrf = fetchCsrf();
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "%s"}
                                """.formatted(name, email, password)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie sessionCookie = result.getResponse().getCookie(SESSION_COOKIE_NAME);
        assertThat(sessionCookie).isNotNull();
        return sessionCookie;
    }

    @Test
    @DisplayName("Should reject forged unsigned cookie built from SPRING_SESSION.SESSION_ID, tampered signature, and transplanted signature with 401")
    void shouldRejectUnsignedAndForgedSessionCookies() throws Exception {
        String emailA = "cookie-a-" + UUID.randomUUID() + "@example.com";
        String emailB = "cookie-b-" + UUID.randomUUID() + "@example.com";

        Cookie validCookieA = registerAndGetSessionCookie("Alice", emailA, "alicePass123!");
        Cookie validCookieB = registerAndGetSessionCookie("Bob", emailB, "bobPass123!");

        // Sanity check: signed cookie works
        mockMvc.perform(get("/api/v1/me").cookie(validCookieA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(emailA));

        // 1. Read raw SESSION_ID directly from SPRING_SESSION table (simulating DB dump leak)
        String userIdA = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?", String.class, emailA);
        String rawSessionIdA = jdbcTemplate.queryForObject(
                "SELECT session_id FROM spring_session WHERE principal_name = ?", String.class, userIdA);
        assertThat(rawSessionIdA).isNotBlank();

        // Forge unsigned cookie: Base64(SESSION_ID) without HMAC signature -> must return 401
        String unsignedCookieValue = Base64.getEncoder()
                .encodeToString(rawSessionIdA.getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(get("/api/v1/me").cookie(new Cookie(SESSION_COOKIE_NAME, unsignedCookieValue)))
                .andExpect(status().isUnauthorized());

        // 2. Tamper one character in User A's signature -> must return 401
        String decodedA = new String(Base64.getDecoder().decode(validCookieA.getValue()), StandardCharsets.UTF_8);
        int dotA = decodedA.lastIndexOf('.');
        assertThat(dotA).isPositive();
        String sigA = decodedA.substring(dotA + 1);
        char flipped = sigA.charAt(0) == 'a' ? 'b' : 'a';
        String tamperedSig = flipped + sigA.substring(1);
        String tamperedCookieValue = Base64.getEncoder()
                .encodeToString((rawSessionIdA + "." + tamperedSig).getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(get("/api/v1/me").cookie(new Cookie(SESSION_COOKIE_NAME, tamperedCookieValue)))
                .andExpect(status().isUnauthorized());

        // 3. Transplant User B's valid signature onto User A's session ID -> must return 401
        String decodedB = new String(Base64.getDecoder().decode(validCookieB.getValue()), StandardCharsets.UTF_8);
        int dotB = decodedB.lastIndexOf('.');
        assertThat(dotB).isPositive();
        String sigB = decodedB.substring(dotB + 1);
        String transplantedCookieValue = Base64.getEncoder()
                .encodeToString((rawSessionIdA + "." + sigB).getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(get("/api/v1/me").cookie(new Cookie(SESSION_COOKIE_NAME, transplantedCookieValue)))
                .andExpect(status().isUnauthorized());

        // 4. Garbage non-Base64 cookie -> must return 401 (never 500)
        mockMvc.perform(get("/api/v1/me").cookie(new Cookie(SESSION_COOKIE_NAME, "not!valid!base64")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Should preserve login session rotation, password change rotation, and clean logout cookie deletion")
    void shouldPreserveLoginRotationPasswordChangeAndLogout() throws Exception {
        String email = "cookie-life-" + UUID.randomUUID() + "@example.com";
        Cookie registeredCookie = registerAndGetSessionCookie("LifeUser", email, "initialPass123!");
        CsrfContext csrf = fetchCsrf();

        // Login with existing session rotates session ID and issues a new signed cookie
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .cookie(registeredCookie, csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "initialPass123!"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn();
        Cookie rotatedLoginCookie = loginResult.getResponse().getCookie(SESSION_COOKIE_NAME);
        assertThat(rotatedLoginCookie).isNotNull();
        assertThat(rotatedLoginCookie.getValue()).isNotEqualTo(registeredCookie.getValue());

        mockMvc.perform(get("/api/v1/me").cookie(registeredCookie))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/me").cookie(rotatedLoginCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        // Password change rotates session ID and issues a new signed cookie
        MvcResult pwResult = mockMvc.perform(post("/api/v1/me/password")
                        .cookie(rotatedLoginCookie, csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentPassword": "initialPass123!", "newPassword": "rotatedPass456!"}
                                """))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie rotatedPwCookie = pwResult.getResponse().getCookie(SESSION_COOKIE_NAME);
        assertThat(rotatedPwCookie).isNotNull();
        assertThat(rotatedPwCookie.getValue()).isNotEqualTo(rotatedLoginCookie.getValue());

        mockMvc.perform(get("/api/v1/me").cookie(rotatedLoginCookie))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/me").cookie(rotatedPwCookie))
                .andExpect(status().isOk());

        // Logout clears cookie with empty value (not signed) and Max-Age=0
        MvcResult logoutResult = mockMvc.perform(post("/api/v1/auth/logout")
                        .cookie(rotatedPwCookie, csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token()))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie clearedCookie = logoutResult.getResponse().getCookie(SESSION_COOKIE_NAME);
        assertThat(clearedCookie).isNotNull();
        assertThat(clearedCookie.getValue()).isEmpty();
        assertThat(clearedCookie.getMaxAge()).isZero();

        mockMvc.perform(get("/api/v1/me").cookie(rotatedPwCookie))
                .andExpect(status().isUnauthorized());
    }
}
