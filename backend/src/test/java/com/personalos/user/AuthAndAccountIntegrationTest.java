package com.personalos.user;

import com.personalos.user.service.PasswordResetEmailSender;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mail.MailSendException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@ExtendWith(OutputCaptureExtension.class)
@DisplayName("Stage 1 Auth and Account API")
class AuthAndAccountIntegrationTest {

    private static final String SESSION_COOKIE_NAME = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PasswordResetEmailSender passwordResetEmailSender;

    private record CsrfContext(Cookie cookie, String token) {}

    private CsrfContext fetchCsrf() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrfCookie = result.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrfCookie).isNotNull();
        assertThat(xsrfCookie.isHttpOnly()).isFalse();
        assertThat(xsrfCookie.getValue()).isNotBlank();
        return new CsrfContext(xsrfCookie, xsrfCookie.getValue());
    }

    private Cookie extractSessionCookie(MvcResult result) {
        Cookie sessionCookie = result.getResponse().getCookie(SESSION_COOKIE_NAME);
        assertThat(sessionCookie).as("Expected %s cookie", SESSION_COOKIE_NAME).isNotNull();
        assertThat(sessionCookie.getValue()).isNotBlank();
        String setCookieHeader = result.getResponse().getHeaders("Set-Cookie").stream()
                .filter(h -> h.startsWith(SESSION_COOKIE_NAME + "="))
                .findFirst()
                .orElse("");
        assertThat(setCookieHeader).contains("HttpOnly").contains("SameSite=Lax");
        return sessionCookie;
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
                .andExpect(jsonPath("$.name").value(name))
                .andExpect(jsonPath("$.email").value(email.toLowerCase()))
                .andExpect(jsonPath("$.onboardingCompleted").value(false))
                .andReturn();
        return extractSessionCookie(result);
    }

    @Nested
    @DisplayName("CSRF and validation")
    class CsrfAndValidation {

        @Test
        @DisplayName("Should reject POST without CSRF token with RFC 9457 403")
        void shouldRejectPostWithoutCsrfToken() throws Exception {
            mockMvc.perform(post("/api/v1/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"name": "Alex", "email": "nocsrf@example.com", "password": "longpassword123"}
                                    """))
                    .andExpect(status().isForbidden())
                    .andExpect(content().contentType("application/problem+json"))
                    .andExpect(jsonPath("$.code").value("CSRF_INVALID"));
        }

        @Test
        @DisplayName("Should return field-level validation errors on invalid registration payload")
        void shouldReturnFieldValidationErrors() throws Exception {
            CsrfContext csrf = fetchCsrf();

            mockMvc.perform(post("/api/v1/auth/register")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"name": "Alex", "email": "bad-email", "password": "short"}
                                    """))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentType("application/problem+json"))
                    .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                    .andExpect(jsonPath("$.errors").isArray())
                    .andExpect(jsonPath("$.errors.length()").value(2));
        }
    }

    @Nested
    @DisplayName("Account isolation between two users")
    class AccountIsolation {

        @Test
        @DisplayName("Two test accounts must never see or overwrite each other's profile or settings")
        void twoAccountsAreCompletelyIsolated() throws Exception {
            String emailA = "alice-" + UUID.randomUUID() + "@example.com";
            String emailB = "bob-" + UUID.randomUUID() + "@example.com";

            Cookie sessionA = registerAndGetSessionCookie("Alice", emailA, "aliceSecret123!");
            Cookie sessionB = registerAndGetSessionCookie("Bob", emailB, "bobSecret123!");

            CsrfContext csrfB = fetchCsrf();
            mockMvc.perform(patch("/api/v1/me/settings")
                            .cookie(sessionB, csrfB.cookie())
                            .header("X-XSRF-TOKEN", csrfB.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {
                                      "timezone": "America/New_York",
                                      "focusWorkSeconds": 1500,
                                      "theme": "DARK",
                                      "enabledModules": ["FOCUS", "FINANCE"]
                                    }
                                    """))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.timezone").value("America/New_York"))
                    .andExpect(jsonPath("$.focusWorkSeconds").value(1500))
                    .andExpect(jsonPath("$.theme").value("DARK"))
                    .andExpect(jsonPath("$.enabledModules.length()").value(2));

            // Account A still sees only Alice's profile and untouched default settings
            mockMvc.perform(get("/api/v1/me").cookie(sessionA))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.name").value("Alice"))
                    .andExpect(jsonPath("$.email").value(emailA));

            mockMvc.perform(get("/api/v1/me/settings").cookie(sessionA))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.timezone").value("Europe/Warsaw"))
                    .andExpect(jsonPath("$.focusWorkSeconds").value(3000))
                    .andExpect(jsonPath("$.theme").value("SYSTEM"))
                    .andExpect(jsonPath("$.enabledModules.length()").value(4));

            // Account B cannot hijack Account A's email
            mockMvc.perform(patch("/api/v1/me")
                            .cookie(sessionB, csrfB.cookie())
                            .header("X-XSRF-TOKEN", csrfB.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s"}
                                    """.formatted(emailA)))
                    .andExpect(status().isConflict())
                    .andExpect(content().contentType("application/problem+json"))
                    .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
        }
    }

    @Nested
    @DisplayName("Authentication, password reset, and lifecycle")
    class AuthLifecycle {

        @Test
        @DisplayName("Should support logout, login, password change, and account deletion")
        void shouldSupportFullAccountLifecycle() throws Exception {
            String email = "alex-" + UUID.randomUUID() + "@example.com";
            Cookie session = registerAndGetSessionCookie("Alex", email, "initialPass123!");

            CsrfContext csrf = fetchCsrf();

            // Logout invalidates session
            mockMvc.perform(post("/api/v1/auth/logout")
                            .cookie(session, csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token()))
                    .andExpect(status().isNoContent());

            mockMvc.perform(get("/api/v1/me").cookie(session))
                    .andExpect(status().isUnauthorized());

            // Wrong password returns 401
            mockMvc.perform(post("/api/v1/auth/login")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "wrongPassword123"}
                                    """.formatted(email)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(content().contentType("application/problem+json"))
                    .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));

            // Correct password establishes new HttpOnly session
            MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "initialPass123!"}
                                    """.formatted(email)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.email").value(email))
                    .andReturn();
            Cookie loggedInSession = extractSessionCookie(loginResult);

            // Change password rotates session ID
            MvcResult changePwResult = mockMvc.perform(post("/api/v1/me/password")
                            .cookie(loggedInSession, csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"currentPassword": "initialPass123!", "newPassword": "updatedPass456!"}
                                    """))
                    .andExpect(status().isNoContent())
                    .andReturn();
            Cookie rotatedCookie = changePwResult.getResponse().getCookie(SESSION_COOKIE_NAME);
            Cookie activeSession = rotatedCookie != null ? rotatedCookie : loggedInSession;

            // Delete requires exact DELETE confirmation
            mockMvc.perform(delete("/api/v1/me")
                            .cookie(activeSession, csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"confirmation": "delete"}
                                    """))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

            mockMvc.perform(delete("/api/v1/me")
                            .cookie(activeSession, csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"confirmation": "DELETE"}
                                    """))
                    .andExpect(status().isNoContent());

            mockMvc.perform(get("/api/v1/me").cookie(activeSession))
                    .andExpect(status().isUnauthorized());
        }

        @Test
        @DisplayName("Should reset password using emailed single-use token, revoke old sessions, and hide unknown emails")
        void shouldResetPasswordAndHideUnknownEmails() throws Exception {
            CsrfContext csrf = fetchCsrf();
            clearInvocations(passwordResetEmailSender);

            // Unknown email still returns 202 and sends no email
            mockMvc.perform(post("/api/v1/auth/password-reset")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "nobody@example.com"}
                                    """))
                    .andExpect(status().isAccepted());
            verifyNoInteractions(passwordResetEmailSender);

            String email = "reset-" + UUID.randomUUID() + "@example.com";
            Cookie oldSession = registerAndGetSessionCookie("ResetUser", email, "oldPassword123!");

            mockMvc.perform(post("/api/v1/auth/password-reset")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s"}
                                    """.formatted(email)))
                    .andExpect(status().isAccepted());

            ArgumentCaptor<String> tokenCaptor = ArgumentCaptor.forClass(String.class);
            verify(passwordResetEmailSender).sendPasswordResetEmail(
                    eq(email),
                    eq("ResetUser"),
                    tokenCaptor.capture(),
                    any(Instant.class)
            );
            String rawToken = tokenCaptor.getValue();
            assertThat(rawToken).isNotBlank();

            // Confirm reset succeeds once and revokes previous session
            mockMvc.perform(post("/api/v1/auth/password-reset/confirm")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"token": "%s", "password": "brandNewPassword123!"}
                                    """.formatted(rawToken)))
                    .andExpect(status().isNoContent());

            mockMvc.perform(get("/api/v1/me").cookie(oldSession))
                    .andExpect(status().isUnauthorized());

            // Reusing same token fails
            mockMvc.perform(post("/api/v1/auth/password-reset/confirm")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"token": "%s", "password": "anotherPassword123!"}
                                    """.formatted(rawToken)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("INVALID_RESET_TOKEN"));

            // Can sign in with new password
            mockMvc.perform(post("/api/v1/auth/login")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "brandNewPassword123!"}
                                    """.formatted(email)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.email").value(email));
        }

        @Test
        @DisplayName("Should return 202 and log warning without email or token when password reset email fails")
        void shouldReturnAcceptedWhenPasswordResetEmailDeliveryFails(CapturedOutput output) throws Exception {
            CsrfContext csrf = fetchCsrf();
            String email = "mailfail-" + UUID.randomUUID() + "@example.com";
            registerAndGetSessionCookie("MailFailUser", email, "initialPass123!");

            doThrow(new MailSendException("SMTP unavailable for " + email))
                    .when(passwordResetEmailSender)
                    .sendPasswordResetEmail(eq(email), eq("MailFailUser"), any(String.class), any(Instant.class));

            mockMvc.perform(post("/api/v1/auth/password-reset")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s"}
                                    """.formatted(email)))
                    .andExpect(status().isAccepted())
                    .andExpect(content().string(""));

            ArgumentCaptor<String> tokenCaptor = ArgumentCaptor.forClass(String.class);
            verify(passwordResetEmailSender).sendPasswordResetEmail(
                    eq(email),
                    eq("MailFailUser"),
                    tokenCaptor.capture(),
                    any(Instant.class)
            );
            String rawToken = tokenCaptor.getValue();
            assertThat(rawToken).isNotBlank();
            assertThat(output.getOut())
                    .contains("Password reset email delivery failed")
                    .doesNotContain(email)
                    .doesNotContain(rawToken);
        }

        @Test
        @DisplayName("Should rate-limit repeated failed sign-in attempts with 429 and Retry-After")
        void shouldRateLimitRepeatedFailedLogins() throws Exception {
            CsrfContext csrf = fetchCsrf();
            String email = "brute-" + UUID.randomUUID() + "@example.com";

            for (int i = 0; i < 10; i++) {
                mockMvc.perform(post("/api/v1/auth/login")
                                .cookie(csrf.cookie())
                                .header("X-XSRF-TOKEN", csrf.token())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {"email": "%s", "password": "wrongPassword123"}
                                        """.formatted(email)))
                        .andExpect(status().isUnauthorized());
            }

            mockMvc.perform(post("/api/v1/auth/login")
                            .cookie(csrf.cookie())
                            .header("X-XSRF-TOKEN", csrf.token())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email": "%s", "password": "wrongPassword123"}
                                    """.formatted(email)))
                    .andExpect(status().isTooManyRequests())
                    .andExpect(header().exists("Retry-After"))
                    .andExpect(content().contentType("application/problem+json"))
                    .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"));
        }
    }
}
