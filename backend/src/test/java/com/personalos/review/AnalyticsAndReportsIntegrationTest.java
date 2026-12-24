package com.personalos.review;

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
import tools.jackson.databind.json.JsonMapper;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Analytics, exercise progress, finance reports, and Monthly Review API")
class AnalyticsAndReportsIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    private record AuthSession(Cookie session, Cookie xsrf) {}

    private AuthSession registerUser(String name) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();

        String email = name.toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "securePassword123!"}
                                """.formatted(name, email)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        return new AuthSession(session, xsrf);
    }

    @Test
    @DisplayName("Should return Focus daily-stats heatmap, Fitness exercise progress, Finance yearly/category reports, and Monthly Review")
    void shouldReturnAnalyticsAcrossAllModules() throws Exception {
        AuthSession user = registerUser("AnalyticsUser");

        // Focus: 2 sessions in Dec 2026
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-10", "startTime": "09:00", "plannedSeconds": 3000, "actualSeconds": 3000}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/focus/daily-stats")
                        .param("from", "2026-12-01")
                        .param("to", "2026-12-31")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(31))
                .andExpect(jsonPath("$[9].actualSeconds").value(3000));

        // Meditation: 1 morning + 1 evening in Dec 2026
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-10", "timeOfDay": "MORNING", "skipped": false, "actualSeconds": 1200}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-10", "timeOfDay": "EVENING", "skipped": false, "actualSeconds": 1200}
                                """))
                .andExpect(status().isCreated());

        // Fitness: Bench press progression (60 kg on Dec 2 -> 67.5 kg on Dec 16)
        MvcResult exRes = mockMvc.perform(post("/api/v1/fitness/exercises")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Bench press", "bodyweight": false}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String benchId = jsonMapper.readTree(exRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2026-12-02",
                                  "completed": true,
                                  "durationSeconds": 3600,
                                  "sets": [
                                    {"exerciseId": "%s", "exerciseName": "Bench press", "setNumber": 1, "reps": 6, "weightKg": 60.0}
                                  ]
                                }
                                """.formatted(benchId)))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2026-12-16",
                                  "completed": true,
                                  "durationSeconds": 3600,
                                  "sets": [
                                    {"exerciseId": "%s", "exerciseName": "Bench press", "setNumber": 1, "reps": 6, "weightKg": 67.5}
                                  ]
                                }
                                """.formatted(benchId)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/fitness/exercises/" + benchId + "/progress").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.points.length()").value(2))
                .andExpect(jsonPath("$.points[0].date").value("2026-12-02"))
                .andExpect(jsonPath("$.points[0].maxWeightKg").value(60.0))
                .andExpect(jsonPath("$.points[1].date").value("2026-12-16"))
                .andExpect(jsonPath("$.points[1].maxWeightKg").value(67.5))
                .andExpect(jsonPath("$.points[1].totalVolumeKg").value(405.0));

        // Finance: Groceries in Nov & Dec + Salary in Dec
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Groceries"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String groceriesId = jsonMapper.readTree(catRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Nov shop", "categoryId": "%s", "amountMinor": 100000, "date": "2026-11-15"}
                                """.formatted(groceriesId)))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Dec shop", "categoryId": "%s", "amountMinor": 120000, "date": "2026-12-15"}
                                """.formatted(groceriesId)))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "INCOME", "title": "Dec salary", "amountMinor": 930000, "date": "2026-12-10"}
                                """))
                .andExpect(status().isCreated());

        // Yearly report 2026
        mockMvc.perform(get("/api/v1/finance/reports/yearly")
                        .param("year", "2026")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.months.length()").value(12))
                .andExpect(jsonPath("$.totalIncome.amountMinor").value(930000))
                .andExpect(jsonPath("$.totalExpenses.amountMinor").value(220000))
                .andExpect(jsonPath("$.months[11].confirmedExpenses.amountMinor").value(120000));

        // Category trends (2 months ending 2026-12)
        mockMvc.perform(get("/api/v1/finance/reports/category-trends")
                        .param("month", "2026-12")
                        .param("months", "2")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.months[0]").value("2026-11"))
                .andExpect(jsonPath("$.months[1]").value("2026-12"))
                .andExpect(jsonPath("$.categories[0].monthlyTotals[0].amountMinor").value(100000))
                .andExpect(jsonPath("$.categories[0].monthlyTotals[1].amountMinor").value(120000));

        // Monthly Review for 2026-12
        mockMvc.perform(get("/api/v1/monthly-reviews")
                        .param("month", "2026-12")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.month").value("2026-12"))
                .andExpect(jsonPath("$.totalFocusSeconds").value(3000))
                .andExpect(jsonPath("$.totalMeditationSessions").value(2))
                .andExpect(jsonPath("$.morningMeditationSessions").value(1))
                .andExpect(jsonPath("$.eveningMeditationSessions").value(1))
                .andExpect(jsonPath("$.workoutsCompleted").value(2))
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(930000))
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(120000))
                .andExpect(jsonPath("$.recentMonthsFinance.length()").value(4));
    }
}
