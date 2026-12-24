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
@DisplayName("Stage 8 Weekly Review cross-module aggregation and Planner priority sync API")
class WeeklyReviewIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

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
    @DisplayName("Should aggregate all four modules for a week and push chosen priorities into next week's Planner")
    void shouldAggregateWeekAndSyncNextWeekPriorities() throws Exception {
        AuthSession user = registerUser("ReviewUser");

        // Seed week 2027-01-04 .. 2027-01-10 across all modules
        // 1. Focus: 1 completed 50-min session on 2027-01-05
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-05", "startTime": "09:00", "plannedSeconds": 3000, "actualSeconds": 3000}
                                """))
                .andExpect(status().isCreated());

        // 2. Meditation: 1 completed 20-min morning session on 2027-01-06
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-06", "timeOfDay": "MORNING", "skipped": false, "actualSeconds": 1200}
                                """))
                .andExpect(status().isCreated());

        // 3. Fitness: 1 completed workout on 2027-01-07
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "kind": "STRENGTH", "date": "2027-01-07", "completed": true, "durationSeconds": 3600}
                                """))
                .andExpect(status().isCreated());

        // 4. Finance: 1 income (8500.00) and 1 expense (2400.00) during that week
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "INCOME", "title": "Salary", "amountMinor": 850000, "date": "2027-01-08"}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Rent", "amountMinor": 240000, "date": "2027-01-05"}
                                """))
                .andExpect(status().isCreated());

        // Fetch Weekly Review for 2027-01-04..2027-01-10 -> verifies all 4 modules aggregated
        mockMvc.perform(get("/api/v1/weekly-reviews")
                        .param("weekStart", "2027-01-04")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekStart").value("2027-01-04"))
                .andExpect(jsonPath("$.weekEnd").value("2027-01-10"))
                .andExpect(jsonPath("$.nextWeekStart").value("2027-01-11"))
                .andExpect(jsonPath("$.focusActualSeconds").value(3000))
                .andExpect(jsonPath("$.focusCompletedSessions").value(1))
                .andExpect(jsonPath("$.meditationCompletedSessions").value(1))
                .andExpect(jsonPath("$.meditationActualSeconds").value(1200))
                .andExpect(jsonPath("$.workoutsCompleted").value(1))
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(850000))
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(240000));

        // Save reflection and 3 priorities for next week (2027-01-11)
        mockMvc.perform(put("/api/v1/weekly-reviews/2027-01-04")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "wins": "Finished the first draft two days early.",
                                  "difficulties": "Afternoon sessions started late after calls.",
                                  "lessons": "Keep calls after 15:00.",
                                  "nextWeekPriorities": [
                                    "Finish client proposal",
                                    "Review January budget",
                                    "Book dentist appointment"
                                  ],
                                  "markCompleted": true
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedAt").isNotEmpty())
                .andExpect(jsonPath("$.nextWeekPriorities.length()").value(3))
                .andExpect(jsonPath("$.nextWeekPlannerTasks.length()").value(3));

        // Verify the 3 priorities appear in Planner tasks AND Dashboard for Monday 2027-01-11!
        mockMvc.perform(get("/api/v1/tasks")
                        .param("priorityDate", "2027-01-11")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].title").value("Finish client proposal"))
                .andExpect(jsonPath("$[1].title").value("Review January budget"))
                .andExpect(jsonPath("$[2].title").value("Book dentist appointment"));

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-11")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priorities.length()").value(3))
                .andExpect(jsonPath("$.priorities[0].title").value("Finish client proposal"));

        // History lists the saved review
        mockMvc.perform(get("/api/v1/weekly-reviews/history").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].weekStart").value("2027-01-04"));
    }

    @Test
    @DisplayName("Should isolate weekly reviews between users")
    void shouldIsolateWeeklyReviewsBetweenUsers() throws Exception {
        AuthSession alice = registerUser("AliceRev");
        AuthSession bob = registerUser("BobRev");

        mockMvc.perform(put("/api/v1/weekly-reviews/2027-01-04")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"wins": "Alice private win", "nextWeekPriorities": ["Alice top priority"], "markCompleted": true}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/weekly-reviews")
                        .param("weekStart", "2027-01-04")
                        .cookie(bob.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.wins").doesNotExist())
                .andExpect(jsonPath("$.nextWeekPriorities").isEmpty());
    }
}
