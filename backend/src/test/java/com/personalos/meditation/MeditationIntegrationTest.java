package com.personalos.meditation;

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
@DisplayName("Stage 5 Meditation timer, slots, and history API")
class MeditationIntegrationTest {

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
    @DisplayName("Should track morning and evening sessions separately and surface them on Dashboard")
    void shouldTrackMorningAndEveningAndFeedDashboard() throws Exception {
        AuthSession user = registerUser("MedUser");

        // Start morning session -> shows up as activeSession on Dashboard
        MvcResult startRes = mockMvc.perform(post("/api/v1/meditation/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "timeOfDay": "MORNING", "plannedSeconds": 1200}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("RUNNING"))
                .andReturn();
        String morningId = jsonMapper.readTree(startRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/dashboard").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeSession.kind").value("MEDITATION"))
                .andExpect(jsonPath("$.activeSession.id").value(morningId));

        // Pause, resume, finish morning session
        mockMvc.perform(post("/api/v1/meditation/sessions/" + morningId + "/pause")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSED"));

        mockMvc.perform(post("/api/v1/meditation/sessions/" + morningId + "/resume")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RUNNING"));

        mockMvc.perform(post("/api/v1/meditation/sessions/" + morningId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1200, "note": "Calm morning sit"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.actualSeconds").value(1200));

        // Start & finish evening session separately
        MvcResult eveningStart = mockMvc.perform(post("/api/v1/meditation/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"timeOfDay": "EVENING", "plannedSeconds": 1200}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String eveningId = jsonMapper.readTree(eveningStart.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/meditation/sessions/" + eveningId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1200}
                                """))
                .andExpect(status().isOk());

        // Add reflection note afterwards
        mockMvc.perform(patch("/api/v1/meditation/sessions/" + eveningId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"note": "Busy head at first, calmer after ten minutes."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.note").value("Busy head at first, calmer after ten minutes."));

        // Dashboard shows both morning and evening DONE and total 2400s
        mockMvc.perform(get("/api/v1/dashboard").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.meditation.actualSeconds").value(2400))
                .andExpect(jsonPath("$.meditation.morning.status").value("DONE"))
                .andExpect(jsonPath("$.meditation.evening.status").value("DONE"));

        // Overview shows all-time 2 sessions, 2400s
        mockMvc.perform(get("/api/v1/meditation/summary").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.allTimeSessions").value(2))
                .andExpect(jsonPath("$.allTimeSeconds").value(2400))
                .andExpect(jsonPath("$.weekDays.length()").value(7));
    }

    @Test
    @DisplayName("Should log skipped slots and isolate meditation sessions between users")
    void shouldSupportSkippedSlotsAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceMed");
        AuthSession bob = registerUser("BobMed");

        MvcResult logged = mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "date": "2027-01-12",
                                  "timeOfDay": "EVENING",
                                  "skipped": true,
                                  "note": "Came home late."
                                }
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SKIPPED"))
                .andReturn();
        String aliceId = jsonMapper.readTree(logged.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-12")
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.meditation.evening.status").value("SKIPPED"));

        // Bob cannot modify or delete Alice's meditation session
        mockMvc.perform(patch("/api/v1/meditation/sessions/" + aliceId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"note": "Hijacked"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MEDITATION_SESSION_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/meditation/sessions/" + aliceId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Should sync linked plan item status and actualSeconds across meditation timer and manual/skip log")
    void shouldSyncLinkedPlanItemWithMeditationSessions() throws Exception {
        AuthSession user = registerUser("MedPlanUser");
        String date = "2027-02-11";

        MvcResult morningPlan = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Morning meditation", "type": "MEDITATION", "date": "%s", "startTime": "07:00", "durationSeconds": 1200}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String morningPlanId = jsonMapper.readTree(morningPlan.getResponse().getContentAsString()).path("id").asString();

        MvcResult eveningPlan = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Evening meditation", "type": "MEDITATION", "date": "%s", "startTime": "21:30", "durationSeconds": 1200}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String eveningPlanId = jsonMapper.readTree(eveningPlan.getResponse().getContentAsString()).path("id").asString();

        // Start morning meditation linked to morningPlanId -> plan item becomes RUNNING
        MvcResult startRes = mockMvc.perform(post("/api/v1/meditation/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"timeOfDay": "MORNING", "plannedSeconds": 1200, "planItemId": "%s"}
                                """.formatted(morningPlanId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.planItemId").value(morningPlanId))
                .andReturn();
        String sessionId = jsonMapper.readTree(startRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"));

        // Finish -> DONE with actualSeconds=1200
        mockMvc.perform(post("/api/v1/meditation/sessions/" + sessionId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1200}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").value(morningPlanId));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(1200));

        // Log skipped evening meditation linked to eveningPlanId -> plan item becomes SKIPPED
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "date": "%s",
                                  "timeOfDay": "EVENING",
                                  "skipped": true,
                                  "planItemId": "%s"
                                }
                                """.formatted(date, eveningPlanId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.planItemId").value(eveningPlanId));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[1].status").value("SKIPPED"))
                .andExpect(jsonPath("$.items[1].actualSeconds").doesNotExist());

        // Deleting meditation session resets morning plan item to PLANNED
        mockMvc.perform(delete("/api/v1/meditation/sessions/" + sessionId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").doesNotExist());
    }

    @Test
    @DisplayName("Should default omitted skipped flag to false when logging a meditation entry")
    void shouldDefaultOmittedSkippedToFalse() throws Exception {
        AuthSession user = registerUser("MedDefaultSkipped");

        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2026-12-26", "timeOfDay": "MORNING", "actualSeconds": 1200, "startTime": "07:00"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.actualSeconds").value(1200));
    }

    @Test
    @DisplayName("Should return NOT_PLANNED for unscheduled meditation slots and PLANNED when a plan item exists")
    void shouldDistinguishNotPlannedAndPlannedMeditationSlots() throws Exception {
        AuthSession user = registerUser("MedNotPlanned");
        String date = "2027-02-18";

        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Morning meditation", "type": "MEDITATION", "date": "%s", "startTime": "07:00", "durationSeconds": 1200}
                                """.formatted(date)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/meditation/summary").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today.morning.status").value("PLANNED"))
                .andExpect(jsonPath("$.today.morning.plannedTime").value("07:00"))
                .andExpect(jsonPath("$.today.evening.status").value("NOT_PLANNED"))
                .andExpect(jsonPath("$.today.evening.plannedTime").doesNotExist());

        mockMvc.perform(get("/api/v1/dashboard").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.meditation.morning.status").value("PLANNED"))
                .andExpect(jsonPath("$.meditation.evening.status").value("NOT_PLANNED"));
    }
}
