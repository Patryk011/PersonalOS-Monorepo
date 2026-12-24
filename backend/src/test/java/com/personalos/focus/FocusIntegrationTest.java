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
                                  "date": "2027-01-11",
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
}
