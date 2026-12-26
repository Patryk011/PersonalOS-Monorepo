package com.personalos.focus;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Stage 4 Focus timer, history, and targets API")
class FocusIntegrationTest {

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
    @DisplayName("Should enforce single active session, idempotent clientId, early-end counting, and live Dashboard state")
    void shouldManageTimerLifecycleAndFeedDashboard() throws Exception {
        AuthSession user = registerUser("FocusUser");
        UUID clientId = UUID.randomUUID();

        // Create a task to link
        MvcResult taskResult = mockMvc.perform(post("/api/v1/tasks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Finish client proposal"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String taskId = jsonMapper.readTree(taskResult.getResponse().getContentAsString()).path("id").asString();

        // Start session
        MvcResult startResult = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "kind": "WORK",
                                  "plannedSeconds": 3000,
                                  "taskId": "%s"
                                }
                                """.formatted(clientId, taskId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("RUNNING"))
                .andExpect(jsonPath("$.taskTitle").value("Finish client proposal"))
                .andExpect(jsonPath("$.serverTime").isNotEmpty())
                .andReturn();
        String sessionId = jsonMapper.readTree(startResult.getResponse().getContentAsString()).path("id").asString();

        // Replay with same clientId returns same session
        mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "kind": "WORK", "plannedSeconds": 3000}
                                """.formatted(clientId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(sessionId));

        // Second active session with different clientId is blocked with 409
        mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "kind": "WORK"}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ACTIVE_SESSION_EXISTS"));

        // Pause -> Dashboard shows PAUSED activeSession
        mockMvc.perform(post("/api/v1/focus/sessions/" + sessionId + "/pause")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSED"))
                .andExpect(jsonPath("$.pausedAt").isNotEmpty());

        mockMvc.perform(get("/api/v1/dashboard").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emptyState").value(false))
                .andExpect(jsonPath("$.activeSession.id").value(sessionId))
                .andExpect(jsonPath("$.activeSession.status").value("PAUSED"))
                .andExpect(jsonPath("$.activeSession.taskTitle").value("Finish client proposal"));

        // Resume -> RUNNING
        mockMvc.perform(post("/api/v1/focus/sessions/" + sessionId + "/resume")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RUNNING"))
                .andExpect(jsonPath("$.pausedAt").doesNotExist());

        // End early (1800s of 3000s): counts actualSeconds, does NOT count completedSessions
        mockMvc.perform(post("/api/v1/focus/sessions/" + sessionId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1800, "note": "Interrupted by call"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ENDED_EARLY"))
                .andExpect(jsonPath("$.actualSeconds").value(1800));

        // Start a second session and complete it (3000s of 3000s)
        MvcResult secondStart = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"plannedSeconds": 3000}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String secondId = jsonMapper.readTree(secondStart.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/focus/sessions/" + secondId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 3000}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Dashboard shows total 4800s actual and 1 completed session
        mockMvc.perform(get("/api/v1/dashboard").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeSession").doesNotExist())
                .andExpect(jsonPath("$.focus.actualSeconds").value(4800))
                .andExpect(jsonPath("$.focus.completedSessions").value(1));
    }

    @Test
    @DisplayName("Should preserve historical focus targets when new effective-dated targets are saved")
    void shouldPreserveHistoricalTargets() throws Exception {
        AuthSession user = registerUser("TargetUser");

        // Initial target from 2027-01-01: 12000s on Monday
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "2027-01-01",
                                  "mondaySeconds": 12000,
                                  "tuesdaySeconds": 12000,
                                  "wednesdaySeconds": 12000,
                                  "thursdaySeconds": 12000,
                                  "fridaySeconds": 12000,
                                  "saturdaySeconds": 6000,
                                  "sundaySeconds": 3000
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(69000));

        // Raised target from 2027-01-11: 18000s on Monday
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "2027-01-11",
                                  "mondaySeconds": 18000,
                                  "tuesdaySeconds": 18000,
                                  "wednesdaySeconds": 18000,
                                  "thursdaySeconds": 18000,
                                  "fridaySeconds": 18000,
                                  "saturdaySeconds": 12000,
                                  "sundaySeconds": 6000
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(108000));

        // Past Monday 2027-01-04 still sees 12000s
        mockMvc.perform(get("/api/v1/focus/summary")
                        .param("date", "2027-01-04")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.todayPlannedSeconds").value(12000));

        // New Monday 2027-01-11 sees 18000s
        mockMvc.perform(get("/api/v1/focus/summary")
                        .param("date", "2027-01-11")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.todayPlannedSeconds").value(18000));
    }

    @Test
    @DisplayName("Should support manual session logging, editing, deletion, and strict user isolation")
    void shouldLogEditDeleteAndIsolateSessions() throws Exception {
        AuthSession alice = registerUser("AliceFocus");
        AuthSession bob = registerUser("BobFocus");

        MvcResult manual = mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "date": "2026-12-11",
                                  "startTime": "13:00",
                                  "plannedSeconds": 3000,
                                  "actualSeconds": 1800,
                                  "note": "Phone call"
                                }
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENDED_EARLY"))
                .andReturn();
        String sessionId = jsonMapper.readTree(manual.getResponse().getContentAsString()).path("id").asString();

        // Alice updates actualSeconds to 3000 -> upgrades status to COMPLETED
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 3000}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Bob gets 404 when trying to edit or delete Alice's session
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"note": "Hijack"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("FOCUS_SESSION_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/focus/sessions/" + sessionId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());

        // Alice deletes her session cleanly
        mockMvc.perform(delete("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Should sync linked plan item status and actualSeconds across focus session lifecycle")
    void shouldSyncLinkedPlanItemWithFocusSessions() throws Exception {
        AuthSession user = registerUser("PlanSyncFocus");
        String date = "2027-02-10";

        // Create a 100-minute (6000s) FOCUS plan block
        MvcResult blockRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Deep work block",
                                  "type": "FOCUS",
                                  "date": "%s",
                                  "startTime": "09:00",
                                  "durationSeconds": 6000
                                }
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLANNED"))
                .andExpect(jsonPath("$.actualSeconds").doesNotExist())
                .andReturn();
        String planItemId = jsonMapper.readTree(blockRes.getResponse().getContentAsString()).path("id").asString();

        // Start 1st 50-min WORK session -> plan item becomes RUNNING
        MvcResult s1Start = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "kind": "WORK",
                                  "plannedSeconds": 3000,
                                  "planItemId": "%s"
                                }
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String s1Id = jsonMapper.readTree(s1Start.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"))
                .andExpect(jsonPath("$.items[0].actualSeconds").doesNotExist());

        // Pause -> plan item stays RUNNING
        mockMvc.perform(post("/api/v1/focus/sessions/" + s1Id + "/pause")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"));

        // Finish 1st session (3000s < 6000s) -> status PLANNED, actualSeconds 3000
        mockMvc.perform(post("/api/v1/focus/sessions/" + s1Id + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 3000}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(3000));

        // Start & finish 2nd 50-min session -> total 6000s >= 6000s -> status DONE, actualSeconds 6000
        MvcResult s2Start = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "kind": "WORK",
                                  "plannedSeconds": 3000,
                                  "planItemId": "%s"
                                }
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String s2Id = jsonMapper.readTree(s2Start.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(3000));

        mockMvc.perform(post("/api/v1/focus/sessions/" + s2Id + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 3000}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(6000));

        // Start a 3rd session and cancel it -> reverts to DONE with 6000s
        MvcResult s3Start = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"kind": "WORK", "plannedSeconds": 3000, "planItemId": "%s"}
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String s3Id = jsonMapper.readTree(s3Start.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/focus/sessions/" + s3Id + "/cancel")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(6000));

        // Delete both recorded sessions -> reverts to PLANNED and actualSeconds null
        mockMvc.perform(delete("/api/v1/focus/sessions/" + s1Id)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/v1/focus/sessions/" + s2Id)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").doesNotExist());

        // Manual past session linked to plan item: 6000s -> DONE, PATCH down to 4800s -> PLANNED
        MvcResult pastManual = mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "date": "2026-12-10",
                                  "startTime": "09:00",
                                  "plannedSeconds": 6000,
                                  "actualSeconds": 6000,
                                  "planItemId": "%s"
                                }
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String pastManualId = jsonMapper.readTree(pastManual.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(6000));

        mockMvc.perform(patch("/api/v1/focus/sessions/" + pastManualId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 4800}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(4800));

        mockMvc.perform(delete("/api/v1/focus/sessions/" + pastManualId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        // Start & finish a new session, then delete plan item -> session remains with planItemId cleared
        MvcResult s4Start = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"kind": "WORK", "plannedSeconds": 1800, "planItemId": "%s"}
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String s4Id = jsonMapper.readTree(s4Start.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/focus/sessions/" + s4Id + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1800}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").value(planItemId));

        mockMvc.perform(delete("/api/v1/plan-items/" + planItemId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/focus/sessions").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(s4Id))
                .andExpect(jsonPath("$[0].planItemId").doesNotExist());
    }

    @Test
    @DisplayName("Should switch and clear planItemId on running and finished focus sessions and recalculate old and new plan items")
    void shouldSwitchAndClearPlanItemOnActiveAndCompletedSessions() throws Exception {
        AuthSession alice = registerUser("SwitchPlanAlice");
        AuthSession bob = registerUser("SwitchPlanBob");
        String date = "2027-02-20";

        MvcResult planARes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Block A", "type": "FOCUS", "date": "%s", "startTime": "09:00", "durationSeconds": 3000}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String planAId = jsonMapper.readTree(planARes.getResponse().getContentAsString()).path("id").asString();

        MvcResult planBRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Block B", "type": "FOCUS", "date": "%s", "startTime": "11:00", "durationSeconds": 3000}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String planBId = jsonMapper.readTree(planBRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult bobPlanRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Bob Block", "type": "FOCUS", "date": "%s", "startTime": "09:00", "durationSeconds": 3000}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String bobPlanId = jsonMapper.readTree(bobPlanRes.getResponse().getContentAsString()).path("id").asString();

        // Start active session linked to Block A -> A is RUNNING, B is PLANNED
        MvcResult startRes = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"kind": "WORK", "plannedSeconds": 3000, "planItemId": "%s"}
                                """.formatted(planAId)))
                .andExpect(status().isCreated())
                .andReturn();
        String sessionId = jsonMapper.readTree(startRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"))
                .andExpect(jsonPath("$.items[1].status").value("PLANNED"));

        // Foreign planItemId rejected with 404
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"planItemId": "%s"}
                                """.formatted(bobPlanId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PLAN_ITEM_NOT_FOUND"));

        // Switch running session from A to B -> A reverts to PLANNED, B becomes RUNNING
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"planItemId": "%s"}
                                """.formatted(planBId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").value(planBId));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[1].status").value("RUNNING"));

        // Clear planItemId while still running -> B reverts to PLANNED
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clearPlanItem": true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").doesNotExist());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[1].status").value("PLANNED"));

        // Re-link to A while running and finish -> A becomes DONE (3000s)
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"planItemId": "%s"}
                                """.formatted(planAId)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/focus/sessions/" + sessionId + "/finish")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 3000}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(3000))
                .andExpect(jsonPath("$.items[1].status").value("PLANNED"));

        // Reassign finished session from A to B -> A reverts to PLANNED/null, B becomes DONE/3000
        mockMvc.perform(patch("/api/v1/focus/sessions/" + sessionId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"planItemId": "%s"}
                                """.formatted(planBId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").value(planBId));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").doesNotExist())
                .andExpect(jsonPath("$.items[1].status").value("DONE"))
                .andExpect(jsonPath("$.items[1].actualSeconds").value(3000));
    }

    @Test
    @DisplayName("Should return planItemTitle, support planItemId in manual log, reject future-ending sessions, and return 404 for unknown paths")
    void shouldReturnPlanItemTitleLogManualWithPlanItemRejectFutureAndReturn404() throws Exception {
        AuthSession alice = registerUser("DetailsAlice");
        AuthSession bob = registerUser("DetailsBob");
        String pastDate = "2026-12-10";
        String futureDate = java.time.LocalDate.now().plusDays(3).toString();

        MvcResult planRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Deep Architecture Work", "type": "FOCUS", "date": "%s", "startTime": "09:00", "durationSeconds": 3000}
                                """.formatted(pastDate)))
                .andExpect(status().isCreated())
                .andReturn();
        String planItemId = jsonMapper.readTree(planRes.getResponse().getContentAsString()).path("id").asString();

        // Manual log linked to planItemId -> returns planItemTitle and marks plan item DONE
        MvcResult manualRes = mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "date": "%s",
                                  "startTime": "09:00",
                                  "plannedSeconds": 3000,
                                  "actualSeconds": 3000,
                                  "planItemId": "%s"
                                }
                                """.formatted(pastDate, planItemId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.planItemId").value(planItemId))
                .andExpect(jsonPath("$.planItemTitle").value("Deep Architecture Work"))
                .andReturn();
        String manualId = jsonMapper.readTree(manualRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", pastDate).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(3000));

        // Listing sessions also includes planItemTitle
        mockMvc.perform(get("/api/v1/focus/sessions")
                        .param("from", pastDate)
                        .param("to", pastDate)
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].planItemTitle").value("Deep Architecture Work"));

        // Foreign planItemId in manual log -> 404
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "date": "%s",
                                  "startTime": "09:00",
                                  "plannedSeconds": 3000,
                                  "actualSeconds": 3000,
                                  "planItemId": "%s"
                                }
                                """.formatted(pastDate, planItemId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PLAN_ITEM_NOT_FOUND"));

        // Manual log ending in the future -> 400 SESSION_IN_FUTURE at startTime
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "date": "%s",
                                  "startTime": "09:00",
                                  "plannedSeconds": 3000,
                                  "actualSeconds": 3000
                                }
                                """.formatted(futureDate)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("SESSION_IN_FUTURE"))
                .andExpect(jsonPath("$.errors[0].field").value("startTime"));

        // PATCH pushing today's completed session into the future -> 400 SESSION_IN_FUTURE
        MvcResult liveStart = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"kind": "WORK", "plannedSeconds": 3000, "planItemId": "%s"}
                                """.formatted(planItemId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.planItemTitle").value("Deep Architecture Work"))
                .andReturn();
        String liveId = jsonMapper.readTree(liveStart.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/focus/sessions/" + liveId + "/finish")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 60}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/focus/sessions/" + liveId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 86400}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("SESSION_IN_FUTURE"))
                .andExpect(jsonPath("$.errors[0].field").value("startTime"));

        // Authenticated request to nonexistent endpoint returns 404 (not 500)
        mockMvc.perform(get("/api/v1/no-such-thing").cookie(alice.session()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    @DisplayName("Should allow 371-day range on daily-stats and hourly-stats with exact sum parity and cross-hour splitting")
    void shouldReturnHourlyStatsMatchingDailyStatsAndSupport371DayRange() throws Exception {
        AuthSession user = registerUser("StatsFocusUser");

        // Log a cross-hour WORK session on 2026-12-10: 09:40..10:30 (3000s = 1200s @ 09 + 1800s @ 10)
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-10", "startTime": "09:40", "plannedSeconds": 3000, "actualSeconds": 3000}
                                """))
                .andExpect(status().isCreated());

        // 371-day range succeeds on both daily-stats and hourly-stats
        MvcResult dailyRes = mockMvc.perform(get("/api/v1/focus/daily-stats")
                        .param("from", "2025-12-20")
                        .param("to", "2026-12-25")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(371))
                .andReturn();

        MvcResult hourlyRes = mockMvc.perform(get("/api/v1/focus/hourly-stats")
                        .param("from", "2025-12-20")
                        .param("to", "2026-12-25")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(24))
                .andExpect(jsonPath("$[0].hour").value(0))
                .andExpect(jsonPath("$[9].actualSeconds").value(1200))
                .andExpect(jsonPath("$[10].actualSeconds").value(1800))
                .andExpect(jsonPath("$[23].hour").value(23))
                .andReturn();

        int dailySum = 0;
        for (var node : jsonMapper.readTree(dailyRes.getResponse().getContentAsString())) {
            dailySum += node.path("actualSeconds").asInt();
        }
        int hourlySum = 0;
        for (var node : jsonMapper.readTree(hourlyRes.getResponse().getContentAsString())) {
            hourlySum += node.path("actualSeconds").asInt();
        }
        assertThat(hourlySum).isEqualTo(dailySum).isEqualTo(3000);

        // 372-day range rejected with 400 DATE_RANGE_TOO_LARGE
        mockMvc.perform(get("/api/v1/focus/daily-stats")
                        .param("from", "2025-12-19")
                        .param("to", "2026-12-25")
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DATE_RANGE_TOO_LARGE"));

        mockMvc.perform(get("/api/v1/focus/hourly-stats")
                        .param("from", "2025-12-19")
                        .param("to", "2026-12-25")
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DATE_RANGE_TOO_LARGE"));
    }
}
