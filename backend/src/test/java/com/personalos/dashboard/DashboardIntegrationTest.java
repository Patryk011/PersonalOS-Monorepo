package com.personalos.dashboard;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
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
@DisplayName("Stage 2 Dashboard API")
class DashboardIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    private record AuthSession(Cookie session, Cookie xsrf) {}

    private AuthSession registerNewUser() throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();

        String email = "dash-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Alex", "email": "%s", "password": "securePassword123!"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        return new AuthSession(session, xsrf);
    }

    @Test
    @DisplayName("Should return 401 RFC 9457 ProblemDetail when unauthenticated")
    void shouldRejectUnauthenticatedRequest() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("Should return clean empty-state dashboard for a brand-new account")
    void shouldReturnEmptyStateForNewAccount() throws Exception {
        AuthSession auth = registerNewUser();

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-13")
                        .cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value("2027-01-13"))
                .andExpect(jsonPath("$.timezone").value("Europe/Warsaw"))
                .andExpect(jsonPath("$.dayStartTime").value("07:00"))
                .andExpect(jsonPath("$.dayEndTime").value("22:30"))
                .andExpect(jsonPath("$.emptyState").value(true))
                .andExpect(jsonPath("$.activeSession").value(nullValue()))
                .andExpect(jsonPath("$.upcoming").isEmpty())
                .andExpect(jsonPath("$.timeline").isEmpty())
                .andExpect(jsonPath("$.priorities").isEmpty())
                .andExpect(jsonPath("$.focus.plannedSeconds").value(0))
                .andExpect(jsonPath("$.focus.actualSeconds").value(0))
                .andExpect(jsonPath("$.meditation.plannedSeconds").value(0))
                .andExpect(jsonPath("$.meditation.morning.status").value("NOT_PLANNED"))
                .andExpect(jsonPath("$.meditation.evening.status").value("NOT_PLANNED"))
                .andExpect(jsonPath("$.fitness.workoutTitle").value(nullValue()))
                .andExpect(jsonPath("$.nextPayment").value(nullValue()));
    }

    @Test
    @DisplayName("Should omit summaries (return null) for disabled modules")
    void shouldReturnNullForDisabledModules() throws Exception {
        AuthSession auth = registerNewUser();

        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"enabledModules": ["FOCUS"]}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/dashboard").cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabledModules.length()").value(1))
                .andExpect(jsonPath("$.enabledModules[0]").value("FOCUS"))
                .andExpect(jsonPath("$.focus.plannedSeconds").value(0))
                .andExpect(jsonPath("$.meditation").value(nullValue()))
                .andExpect(jsonPath("$.fitness").value(nullValue()))
                .andExpect(jsonPath("$.nextPayment").value(nullValue()));
    }

    @Test
    @DisplayName("Should update day bounds and notification preferences and reflect dayEndTime on Dashboard")
    void shouldUpdateDayBoundsAndNotifications() throws Exception {
        AuthSession auth = registerNewUser();

        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dayStartTime": "06:30",
                                  "dayEndTime": "22:00",
                                  "notifications": {
                                    "weeklyReviewReady": true,
                                    "paymentDue": false
                                  }
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dayStartTime").value("06:30"))
                .andExpect(jsonPath("$.dayEndTime").value("22:00"))
                .andExpect(jsonPath("$.notifications.focusSessionEnds").value(true))
                .andExpect(jsonPath("$.notifications.paymentDue").value(false))
                .andExpect(jsonPath("$.notifications.weeklyReviewReady").value(true));

        mockMvc.perform(get("/api/v1/dashboard").cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dayStartTime").value("06:30"))
                .andExpect(jsonPath("$.dayEndTime").value("22:00"));
    }

    @Test
    @DisplayName("Should return 400 ProblemDetail for malformed date query param")
    void shouldRejectInvalidDateParam() throws Exception {
        AuthSession auth = registerNewUser();

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "not-a-date")
                        .cookie(auth.session()))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));
    }

    @Test
    @DisplayName("Should return 405 ProblemDetail for unsupported HTTP method and 404 ProblemDetail for unknown path")
    void shouldReturnProblemDetailForMethodNotAllowedAndUnknownPath() throws Exception {
        AuthSession auth = registerNewUser();
        String sessionPath = "/api/v1/focus/sessions/" + UUID.randomUUID();

        mockMvc.perform(post(sessionPath)
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(header().exists("Allow"))
                .andExpect(jsonPath("$.status").value(405))
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"))
                .andExpect(jsonPath("$.instance").value(sessionPath));

        mockMvc.perform(get("/api/v1/nonexistent-endpoint")
                        .cookie(auth.session()))
                .andExpect(status().isNotFound())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.code").value("NOT_FOUND"))
                .andExpect(jsonPath("$.instance").value("/api/v1/nonexistent-endpoint"));
    }
}
