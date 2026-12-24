package com.personalos.planner;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Stage 3 Planner tasks and timeline blocks API")
class PlannerIntegrationTest {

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
    @DisplayName("Should manage tasks, enforce max three daily priorities, and reflect them on Dashboard")
    void shouldManageTasksAndPrioritiesAndFeedDashboard() throws Exception {
        AuthSession user = registerUser("Alex");

        // Create 3 priorities for 2027-01-13
        for (int i = 1; i <= 3; i++) {
            mockMvc.perform(post("/api/v1/tasks")
                            .cookie(user.session(), user.xsrf())
                            .header("X-XSRF-TOKEN", user.xsrf().getValue())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {
                                      "title": "Priority %d",
                                      "estimatedSeconds": 1800,
                                      "priorityDate": "2027-01-13",
                                      "priorityRank": %d
                                    }
                                    """.formatted(i, i)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.priorityRank").value(i));
        }

        // 4th priority for same day is rejected with 409
        mockMvc.perform(post("/api/v1/tasks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Priority 4", "priorityDate": "2027-01-13"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PRIORITY_LIMIT_REACHED"));

        // Dashboard reflects the 3 priorities and is no longer empty
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emptyState").value(false))
                .andExpect(jsonPath("$.priorities.length()").value(3))
                .andExpect(jsonPath("$.priorities[0].title").value("Priority 1"));
    }

    @Test
    @DisplayName("Should detect overlapping plan items without blocking save and clear overlap when skipped")
    void shouldDetectOverlapsAndSupportSkip() throws Exception {
        AuthSession user = registerUser("PlannerUser");

        // 13:00 - 14:50 (110 min = 6600s)
        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Focus sessions 5-6",
                                  "type": "FOCUS",
                                  "date": "2027-01-13",
                                  "startTime": "13:00",
                                  "durationSeconds": 6600
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.endTime").value("14:50"));

        // Overlapping 14:00 - 14:45 (45 min = 2700s)
        MvcResult secondResult = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Call the accountant",
                                  "type": "TASK",
                                  "date": "2027-01-13",
                                  "startTime": "14:00",
                                  "durationSeconds": 2700
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String secondId = jsonMapper.readTree(secondResult.getResponse().getContentAsString())
                .path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.overlaps.length()").value(1))
                .andExpect(jsonPath("$.overlaps[0].overlapSeconds").value(2700));

        // Skip second item -> overlap disappears cleanly
        mockMvc.perform(patch("/api/v1/plan-items/" + secondId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SKIPPED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SKIPPED"));

        mockMvc.perform(get("/api/v1/plan-items")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overlaps").isEmpty());

        // Dashboard timeline shows both items
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.timeline.length()").value(2))
                .andExpect(jsonPath("$.upcoming.length()").value(1));
    }

    @Test
    @DisplayName("Should return 404 when another account attempts to modify or delete tasks or plan items")
    void shouldIsolatePlannerResourcesBetweenUsers() throws Exception {
        AuthSession alice = registerUser("Alice");
        AuthSession bob = registerUser("Bob");

        MvcResult taskResult = mockMvc.perform(post("/api/v1/tasks")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Alice private task"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String aliceTaskId = jsonMapper.readTree(taskResult.getResponse().getContentAsString())
                .path("id").asString();

        MvcResult itemResult = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Alice block",
                                  "type": "TASK",
                                  "date": "2027-01-13",
                                  "startTime": "09:00",
                                  "durationSeconds": 1800,
                                  "taskId": "%s"
                                }
                                """.formatted(aliceTaskId)))
                .andExpect(status().isCreated())
                .andReturn();
        String aliceItemId = jsonMapper.readTree(itemResult.getResponse().getContentAsString())
                .path("id").asString();

        // Bob cannot update or delete Alice's task
        mockMvc.perform(patch("/api/v1/tasks/" + aliceTaskId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Hijacked"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/tasks/" + aliceTaskId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());

        // Bob cannot link a plan item to Alice's task
        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Bob block",
                                  "type": "TASK",
                                  "date": "2027-01-13",
                                  "startTime": "09:00",
                                  "durationSeconds": 1800,
                                  "taskId": "%s"
                                }
                                """.formatted(aliceTaskId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));

        // Bob cannot update or delete Alice's plan item
        mockMvc.perform(patch("/api/v1/plan-items/" + aliceItemId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SKIPPED"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PLAN_ITEM_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/plan-items/" + aliceItemId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());
    }
}
