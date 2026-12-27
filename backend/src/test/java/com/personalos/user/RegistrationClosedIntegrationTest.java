package com.personalos.user;

import com.personalos.user.model.UserAccount;
import com.personalos.user.model.UserSettings;
import com.personalos.user.repository.UserAccountRepository;
import com.personalos.user.repository.UserSettingsRepository;
import com.personalos.user.service.PasswordResetEmailSender;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.security.registration-enabled=false")
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Auth registration switch when disabled")
class RegistrationClosedIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserAccountRepository userAccountRepository;

    @Autowired
    private UserSettingsRepository userSettingsRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private PasswordResetEmailSender passwordResetEmailSender;

    private record CsrfContext(Cookie cookie, String token) {}

    private CsrfContext fetchCsrf() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = result.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();
        return new CsrfContext(xsrf, xsrf.getValue());
    }

    @Test
    @DisplayName("Should return identical 403 REGISTRATION_CLOSED for both existing and free emails while keeping login and password reset working")
    void shouldBlockRegistrationForBothExistingAndFreeEmailsWhileAllowingLoginAndReset() throws Exception {
        String existingEmail = "existing-closed-" + UUID.randomUUID() + "@example.com";
        String freeEmail = "free-closed-" + UUID.randomUUID() + "@example.com";
        Instant now = Instant.now();
        UUID userId = UUID.randomUUID();
        userAccountRepository.save(new UserAccount(
                userId,
                "ExistingUser",
                existingEmail,
                passwordEncoder.encode("existingPass123!"),
                now
        ));
        userSettingsRepository.save(UserSettings.defaultsFor(userId, now));

        CsrfContext csrf = fetchCsrf();

        // Free email -> 403 REGISTRATION_CLOSED and no account created
        MvcResult freeResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "NewUser", "email": "%s", "password": "newPassword123!"}
                                """.formatted(freeEmail)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.code").value("REGISTRATION_CLOSED"))
                .andReturn();
        assertThat(freeResult.getResponse().getCookie("PERSONAL_OS_SESSION")).isNull();
        assertThat(userAccountRepository.existsByEmailIgnoreCase(freeEmail)).isFalse();

        // Existing email -> identical 403 REGISTRATION_CLOSED (does not reveal email is already registered)
        MvcResult existingResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "ExistingUser", "email": "%s", "password": "anotherPassword123!"}
                                """.formatted(existingEmail)))
                .andExpect(status().isForbidden())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.code").value("REGISTRATION_CLOSED"))
                .andReturn();
        assertThat(existingResult.getResponse().getCookie("PERSONAL_OS_SESSION")).isNull();
        assertThat(existingResult.getResponse().getContentAsString())
                .isEqualTo(freeResult.getResponse().getContentAsString());

        // Login still works for existing accounts
        mockMvc.perform(post("/api/v1/auth/login")
                        .cookie(csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "existingPass123!"}
                                """.formatted(existingEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(existingEmail));

        // Password reset still works
        mockMvc.perform(post("/api/v1/auth/password-reset")
                        .cookie(csrf.cookie())
                        .header("X-XSRF-TOKEN", csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s"}
                                """.formatted(existingEmail)))
                .andExpect(status().isAccepted());
        verify(passwordResetEmailSender).sendPasswordResetEmail(
                eq(existingEmail),
                eq("ExistingUser"),
                any(String.class),
                any(Instant.class)
        );
    }
}
