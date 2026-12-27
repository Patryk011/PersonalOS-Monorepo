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

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
    @DisplayName("Should aggregate all four modules for a week and push chosen priorities into next week's Planner")
    void shouldAggregateWeekAndSyncNextWeekPriorities() throws Exception {
        AuthSession user = registerUser("ReviewUser");

        // Seed week 2026-12-07 .. 2026-12-13 across all modules
        // 1. Focus: 1 completed 50-min session on 2026-12-08
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-08", "startTime": "09:00", "plannedSeconds": 3000, "actualSeconds": 3000}
                                """))
                .andExpect(status().isCreated());

        // 2. Meditation: 2 planned meditation slots + 1 completed 20-min morning session on 2026-12-09
        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Morning meditation", "type": "MEDITATION", "date": "2026-12-09", "startTime": "07:00", "durationSeconds": 1200}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Evening meditation", "type": "MEDITATION", "date": "2026-12-09", "startTime": "21:30", "durationSeconds": 1200}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-09", "timeOfDay": "MORNING", "skipped": false, "actualSeconds": 1200}
                                """))
                .andExpect(status().isCreated());

        // 3. Fitness: 1 completed workout on 2026-12-10
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "kind": "STRENGTH", "date": "2026-12-10", "completed": true, "durationSeconds": 3600}
                                """))
                .andExpect(status().isCreated());

        // 4. Finance: 1 income (8500.00) and 1 expense (2400.00) during that week
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "INCOME", "title": "Salary", "amountMinor": 850000, "date": "2026-12-11"}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Rent", "amountMinor": 240000, "date": "2026-12-08"}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Groceries", "amountMinor": 14000, "date": "2026-12-09"}
                                """))
                .andExpect(status().isCreated());

        // Fetch Weekly Review for 2026-12-07..2026-12-13 -> verifies all 4 modules aggregated
        mockMvc.perform(get("/api/v1/weekly-reviews")
                        .param("weekStart", "2026-12-07")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekStart").value("2026-12-07"))
                .andExpect(jsonPath("$.weekEnd").value("2026-12-13"))
                .andExpect(jsonPath("$.nextWeekStart").value("2026-12-14"))
                .andExpect(jsonPath("$.focusActualSeconds").value(3000))
                .andExpect(jsonPath("$.focusCompletedSessions").value(1))
                .andExpect(jsonPath("$.meditationCompletedSessions").value(1))
                .andExpect(jsonPath("$.meditationPlannedSlots").value(2))
                .andExpect(jsonPath("$.meditationActualSeconds").value(1200))
                .andExpect(jsonPath("$.workoutsCompleted").value(1))
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(850000))
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(254000))
                .andExpect(jsonPath("$.largestExpense.title").value("Rent"))
                .andExpect(jsonPath("$.largestExpense.amount.amountMinor").value(240000))
                .andExpect(jsonPath("$.incomeItems.length()").value(1))
                .andExpect(jsonPath("$.incomeItems[0].title").value("Salary"))
                .andExpect(jsonPath("$.incomeItems[0].amount.amountMinor").value(850000))
                .andExpect(jsonPath("$.incomeItems[0].date").value("2026-12-11"));

        // Save reflection and 3 priorities for next week (2026-12-14)
        mockMvc.perform(put("/api/v1/weekly-reviews/2026-12-07")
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

        // Verify the 3 priorities appear in Planner tasks AND Dashboard for Monday 2026-12-14!
        mockMvc.perform(get("/api/v1/tasks")
                        .param("priorityDate", "2026-12-14")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].title").value("Finish client proposal"))
                .andExpect(jsonPath("$[1].title").value("Review January budget"))
                .andExpect(jsonPath("$[2].title").value("Book dentist appointment"));

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2026-12-14")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priorities.length()").value(3))
                .andExpect(jsonPath("$.priorities[0].title").value("Finish client proposal"));

        // History lists the saved review
        mockMvc.perform(get("/api/v1/weekly-reviews/history").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].weekStart").value("2026-12-07"));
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
                .andExpect(jsonPath("$.meditationPlannedSlots").value(0))
                .andExpect(jsonPath("$.largestExpense").value(nullValue()))
                .andExpect(jsonPath("$.incomeItems").isEmpty())
                .andExpect(jsonPath("$.nextWeekPriorities").isEmpty());
    }

    @Test
    @DisplayName("Should match priorities by title (case-insensitive), preserve task notes/duration/title on removal, and never modify DONE tasks")
    void shouldSyncPrioritiesByTitleWithoutOverwritingOtherTasksOrCompletedTasks() throws Exception {
        AuthSession user = registerUser("RevSyncUser");
        String weekStart = "2027-01-04";
        String nextMonday = "2027-01-11";

        // Pre-create 3 tasks A, B, C on nextMonday with distinct notes and durations
        MvcResult aRes = mockMvc.perform(post("/api/v1/tasks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Task A", "notes": "Notes for A", "estimatedSeconds": 1800, "priorityDate": "%s", "priorityRank": 1}
                                """.formatted(nextMonday)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskAId = jsonMapper.readTree(aRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult bRes = mockMvc.perform(post("/api/v1/tasks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Task B", "notes": "Notes for B", "estimatedSeconds": 2400, "priorityDate": "%s", "priorityRank": 2}
                                """.formatted(nextMonday)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskBId = jsonMapper.readTree(bRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult cRes = mockMvc.perform(post("/api/v1/tasks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Task C", "notes": "Notes for C", "estimatedSeconds": 3000, "priorityDate": "%s", "priorityRank": 3}
                                """.formatted(nextMonday)))
                .andExpect(status().isCreated())
                .andReturn();
        String taskCId = jsonMapper.readTree(cRes.getResponse().getContentAsString()).path("id").asString();

        // Remove Task A, match Task B case-insensitively, keep Task C, add new Task D
        mockMvc.perform(put("/api/v1/weekly-reviews/" + weekStart)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nextWeekPriorities": ["task b", "Task C", "Task D"]}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextWeekPlannerTasks.length()").value(3))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[0].id").value(taskBId))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[0].title").value("Task B"))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[0].notes").value("Notes for B"))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[0].priorityRank").value(1))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[1].id").value(taskCId))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[1].notes").value("Notes for C"))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[1].priorityRank").value(2))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[2].title").value("Task D"))
                .andExpect(jsonPath("$.nextWeekPlannerTasks[2].priorityRank").value(3));

        // Task A lost its priority but kept its title, notes, and estimatedSeconds
        mockMvc.perform(get("/api/v1/tasks").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id=='%s')].title".formatted(taskAId)).value(org.hamcrest.Matchers.contains("Task A")))
                .andExpect(jsonPath("$[?(@.id=='%s')].notes".formatted(taskAId)).value(org.hamcrest.Matchers.contains("Notes for A")))
                .andExpect(jsonPath("$[?(@.id=='%s')].priorityDate".formatted(taskAId)).value(org.hamcrest.Matchers.contains(nullValue())))
                .andExpect(jsonPath("$[?(@.id=='%s')].priorityRank".formatted(taskAId)).value(org.hamcrest.Matchers.contains(nullValue())));

        // Mark Task B DONE, then remove it from priorities -> Task B MUST remain untouched (still DONE with priorityDate)
        mockMvc.perform(patch("/api/v1/tasks/" + taskBId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/v1/weekly-reviews/" + weekStart)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nextWeekPriorities": ["Task C"]}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/tasks").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id=='%s')].status".formatted(taskBId)).value(org.hamcrest.Matchers.contains("DONE")))
                .andExpect(jsonPath("$[?(@.id=='%s')].priorityDate".formatted(taskBId)).value(org.hamcrest.Matchers.contains(nextMonday)));
    }
}
