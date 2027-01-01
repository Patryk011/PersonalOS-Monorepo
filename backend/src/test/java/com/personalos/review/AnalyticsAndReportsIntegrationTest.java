package com.personalos.review;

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
import tools.jackson.databind.json.JsonMapper;

import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private record AuthSession(UUID userId, Cookie session, Cookie xsrf) {}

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
        UUID userId = UUID.fromString(jsonMapper.readTree(regResult.getResponse().getContentAsString()).path("id").asString());
        return new AuthSession(userId, session, xsrf);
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

    @Test
    @DisplayName("Should compute Monthly Review workoutsPlanned from plan history and one-off schedule overrides")
    void shouldComputeMonthlyWorkoutsPlannedUsingPlanHistoryAndScheduleOverrides() throws Exception {
        AuthSession user = registerUser("MonthlyPlanUser");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Warsaw"));

        // Historical month with Monday 1st (March 2021) so effective_from never collides with today
        // Plan v1 (effective 2021-03-08): Mon + Wed
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {"dayOfWeek": 1, "workoutTitle": "Push", "kind": "STRENGTH", "plannedTime": "18:00", "recoveryDay": false},
                                    {"dayOfWeek": 3, "workoutTitle": "Pull", "kind": "STRENGTH", "plannedTime": "18:00", "recoveryDay": false}
                                  ]
                                }
                                """))
                .andExpect(status().isOk());

        jdbcTemplate.update(
                "UPDATE fitness_weekly_plans SET effective_from = ? WHERE user_id = ? AND effective_from = ?",
                Date.valueOf(LocalDate.of(2021, 3, 8)),
                user.userId(),
                Date.valueOf(today)
        );

        // Plan v2 (effective 2021-03-22): Mon + Wed + Fri
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {"dayOfWeek": 1, "workoutTitle": "Push", "kind": "STRENGTH", "plannedTime": "18:00", "recoveryDay": false},
                                    {"dayOfWeek": 3, "workoutTitle": "Pull", "kind": "STRENGTH", "plannedTime": "18:00", "recoveryDay": false},
                                    {"dayOfWeek": 5, "workoutTitle": "Legs", "kind": "STRENGTH", "plannedTime": "18:00", "recoveryDay": false}
                                  ]
                                }
                                """))
                .andExpect(status().isOk());

        jdbcTemplate.update(
                "UPDATE fitness_weekly_plans SET effective_from = ? WHERE user_id = ? AND effective_from = ?",
                Date.valueOf(LocalDate.of(2021, 3, 22)),
                user.userId(),
                Date.valueOf(today)
        );

        // Move Wed 2021-03-17 (week 3) -> Tue 2021-03-23 (week 4)
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "2021-03-17", "toDate": "2021-03-23"}
                                """))
                .andExpect(status().isOk());

        // Move Wed 2021-03-31 (March) -> Thu 2021-04-01 (April)
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "2021-03-31", "toDate": "2021-04-01"}
                                """))
                .andExpect(status().isOk());

        // March 2021:
        // Week 2021-03-01..07 (before plan): 0
        // Week 2021-03-08..14 (v1 Mon, Wed): 2
        // Week 2021-03-15..21 (v1 Mon, Wed moved out): 1
        // Week 2021-03-22..28 (v2 Mon, Wed, Fri + moved Tue): 4
        // Week 2021-03-29..31 (v2 Mon, Wed moved to Apr 1): 1
        // Total = 8
        mockMvc.perform(get("/api/v1/monthly-reviews")
                        .param("month", "2021-03")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.workoutsPlanned").value(8))
                .andExpect(jsonPath("$.weeks.length()").value(5))
                .andExpect(jsonPath("$.weeks[0].workoutsPlanned").value(0))
                .andExpect(jsonPath("$.weeks[1].workoutsPlanned").value(2))
                .andExpect(jsonPath("$.weeks[2].workoutsPlanned").value(1))
                .andExpect(jsonPath("$.weeks[3].workoutsPlanned").value(4))
                .andExpect(jsonPath("$.weeks[4].workoutsPlanned").value(1));

        // April 2021 picks up the workout moved to 2021-04-01 (13 base v2 days + 1 moved = 14)
        mockMvc.perform(get("/api/v1/monthly-reviews")
                        .param("month", "2021-04")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.workoutsPlanned").value(14))
                .andExpect(jsonPath("$.weeks[0].workoutsPlanned").value(2));
    }
}
