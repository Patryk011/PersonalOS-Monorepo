package com.personalos.habit;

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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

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
@DisplayName("Habits CRUD, streaks, schedule history, auto-completion, and CSV export API")
class HabitIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";
    private static final ZoneId WARSAW = ZoneId.of("Europe/Warsaw");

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

    private void backdateHabitStart(UUID habitId, LocalDate startDate) {
        jdbcTemplate.update(
                "UPDATE habits SET start_date = ? WHERE id = ?",
                Date.valueOf(startDate),
                habitId
        );
        jdbcTemplate.update(
                "UPDATE habit_schedules SET effective_from = ? WHERE habit_id = ?",
                Date.valueOf(startDate),
                habitId
        );
    }

    private Map<String, String> unzip(byte[] zipBytes) throws Exception {
        Map<String, String> entries = new HashMap<>();
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes), StandardCharsets.UTF_8)) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                entries.put(entry.getName(), new String(zis.readAllBytes(), StandardCharsets.UTF_8));
                zis.closeEntry();
            }
        }
        return entries;
    }

    @Test
    @DisplayName("Should compute streaks across SKIPPED, OFF, and today's PENDING, preserve history on schedule edit, and validate ranges/days")
    void shouldComputeStreaksAcrossSkippedOffPendingAndPreserveHistoryOnScheduleEdit() throws Exception {
        AuthSession user = registerUser("HabitStreak");
        LocalDate today = LocalDate.now(WARSAW);
        LocalDate dMinus6 = today.minusDays(6);
        LocalDate dMinus5 = today.minusDays(5);
        LocalDate dMinus4 = today.minusDays(4);
        LocalDate dMinus3 = today.minusDays(3);
        LocalDate dMinus2 = today.minusDays(2);
        LocalDate dMinus1 = today.minusDays(1);
        LocalDate tomorrow = today.plusDays(1);

        // Schedule every day EXCEPT dMinus2's weekday (so dMinus2 is OFF!)
        int offDow = dMinus2.getDayOfWeek().getValue();
        StringBuilder initialDaysJson = new StringBuilder("[");
        for (int dow = 1; dow <= 7; dow++) {
            if (dow == offDow) {
                continue;
            }
            if (initialDaysJson.length() > 1) {
                initialDaysJson.append(", ");
            }
            initialDaysJson.append(dow);
        }
        initialDaysJson.append("]");

        MvcResult created = mockMvc.perform(post("/api/v1/habits")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Read 20 pages", "source": "MANUAL", "scheduledDays": %s}
                                """.formatted(initialDaysJson)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Read 20 pages"))
                .andExpect(jsonPath("$.source").value("MANUAL"))
                .andExpect(jsonPath("$.startDate").value(today.toString()))
                .andExpect(jsonPath("$.currentStreak").value(0))
                .andExpect(jsonPath("$.bestStreak").value(0))
                .andReturn();
        UUID habitId = UUID.fromString(jsonMapper.readTree(created.getResponse().getContentAsString()).path("id").asString());

        // Move habit start back 5 days to build a 6-day history (dMinus5 .. today)
        backdateHabitStart(habitId, dMinus5);

        // Mark dMinus5 = DONE, dMinus4 = MISSED (unmarked), dMinus3 = DONE, dMinus2 = OFF, dMinus1 = SKIPPED, today = PENDING
        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus5)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days.length()").value(1))
                .andExpect(jsonPath("$.days[0].date").value(dMinus5.toString()))
                .andExpect(jsonPath("$.days[0].status").value("DONE"));

        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus3)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus1)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SKIPPED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStreak").value(1))
                .andExpect(jsonPath("$.bestStreak").value(1));

        // Now also mark dMinus4 = DONE -> uninterrupted streak of 3 (dMinus5 DONE, dMinus4 DONE, dMinus3 DONE, dMinus2 OFF, dMinus1 SKIPPED, today PENDING)
        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus4)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStreak").value(3))
                .andExpect(jsonPath("$.bestStreak").value(3));

        // List range dMinus6 .. tomorrow -> verifies OFF before startDate, DONE, OFF, SKIPPED, PENDING today, PENDING tomorrow
        mockMvc.perform(get("/api/v1/habits")
                        .param("from", dMinus6.toString())
                        .param("to", tomorrow.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].currentStreak").value(3))
                .andExpect(jsonPath("$[0].bestStreak").value(3))
                .andExpect(jsonPath("$[0].days[0].status").value("OFF"))     // dMinus6 (before startDate)
                .andExpect(jsonPath("$[0].days[1].status").value("DONE"))    // dMinus5
                .andExpect(jsonPath("$[0].days[2].status").value("DONE"))    // dMinus4
                .andExpect(jsonPath("$[0].days[3].status").value("DONE"))    // dMinus3
                .andExpect(jsonPath("$[0].days[4].status").value("OFF"))     // dMinus2 (off schedule)
                .andExpect(jsonPath("$[0].days[5].status").value("SKIPPED")) // dMinus1
                .andExpect(jsonPath("$[0].days[6].status").value("PENDING")) // today
                .andExpect(jsonPath("$[0].days[7].status").value("PENDING")); // tomorrow

        // Edit schedule TODAY to include all 7 days (including dMinus2's weekday):
        // Past dMinus2 MUST remain OFF (old schedule preserved) so currentStreak stays 3 (not reset by fake MISSED)!
        mockMvc.perform(put("/api/v1/habits/" + habitId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Read 25 pages", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Read 25 pages"))
                .andExpect(jsonPath("$.scheduledDays.length()").value(7))
                .andExpect(jsonPath("$.currentStreak").value(3))
                .andExpect(jsonPath("$.bestStreak").value(3));

        // Clear dMinus4 mark -> dMinus4 becomes MISSED, currentStreak drops to 1, bestStreak stays 1 (dMinus5=1, dMinus3=1)
        mockMvc.perform(delete("/api/v1/habits/" + habitId + "/days/" + dMinus4)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days.length()").value(1))
                .andExpect(jsonPath("$.days[0].status").value("MISSED"))
                .andExpect(jsonPath("$.currentStreak").value(1))
                .andExpect(jsonPath("$.bestStreak").value(1));

        // Invalid day marks -> 400: before startDate, future date, and off-schedule past day
        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus6)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + tomorrow)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/v1/habits/" + habitId + "/days/" + dMinus2)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isBadRequest());

        // Range validation: 31 days inclusive -> 200; 32 days -> 400; reversed range -> 400
        mockMvc.perform(get("/api/v1/habits")
                        .param("from", today.minusDays(30).toString())
                        .param("to", today.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/habits")
                        .param("from", today.minusDays(31).toString())
                        .param("to", today.toString())
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DATE_RANGE_TOO_LARGE"));

        mockMvc.perform(get("/api/v1/habits")
                        .param("from", today.toString())
                        .param("to", dMinus1.toString())
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));

        // Export includes habits.csv and habit_days.csv with our habit and entries
        MvcResult exportRes = mockMvc.perform(get("/api/v1/me/export").cookie(user.session()))
                .andExpect(status().isOk())
                .andReturn();
        Map<String, String> exported = unzip(exportRes.getResponse().getContentAsByteArray());
        assertThat(exported.get("habits.csv")).contains("Read 25 pages").contains("MANUAL");
        assertThat(exported.get("habit_days.csv")).contains(habitId.toString()).contains("SKIPPED");
    }

    @Test
    @DisplayName("Should auto-complete FOCUS, MEDITATION, and WORKOUT habits, reject manual DONE on auto habits, and let DONE win over SKIPPED")
    void shouldAutoCompleteFromModulesAndLetDoneWinOverSkipped() throws Exception {
        AuthSession user = registerUser("HabitAuto");
        LocalDate today = LocalDate.now(WARSAW);
        LocalDate yesterday = today.minusDays(1);
        LocalDate twoDaysAgo = today.minusDays(2);

        // Create 3 automatic habits (oldest first: Focus, Meditation, Workout)
        MvcResult focusCreated = mockMvc.perform(post("/api/v1/habits")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Deep focus", "source": "FOCUS", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID focusHabitId = UUID.fromString(jsonMapper.readTree(focusCreated.getResponse().getContentAsString()).path("id").asString());

        MvcResult medCreated = mockMvc.perform(post("/api/v1/habits")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Meditate", "source": "MEDITATION", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID medHabitId = UUID.fromString(jsonMapper.readTree(medCreated.getResponse().getContentAsString()).path("id").asString());

        MvcResult workoutCreated = mockMvc.perform(post("/api/v1/habits")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Train", "source": "WORKOUT", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID workoutHabitId = UUID.fromString(jsonMapper.readTree(workoutCreated.getResponse().getContentAsString()).path("id").asString());

        backdateHabitStart(focusHabitId, twoDaysAgo);
        backdateHabitStart(medHabitId, twoDaysAgo);
        backdateHabitStart(workoutHabitId, twoDaysAgo);

        // Cannot mark DONE on an automatic habit -> 400
        mockMvc.perform(put("/api/v1/habits/" + focusHabitId + "/days/" + today)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("HABIT_AUTO_COMPLETION_ONLY"));

        // Can mark SKIPPED on an automatic habit (yesterday)
        mockMvc.perform(put("/api/v1/habits/" + medHabitId + "/days/" + yesterday)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SKIPPED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].status").value("SKIPPED"));

        // FOCUS:
        // - twoDaysAgo: no target yet -> 1 finished work session (1800s) is enough -> DONE!
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "%s", "startTime": "09:00", "plannedSeconds": 1800, "actualSeconds": 1800}
                                """.formatted(twoDaysAgo)))
                .andExpect(status().isCreated());

        // - Set focus target from yesterday: 6000s every day
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "%s",
                                  "mondaySeconds": 6000,
                                  "tuesdaySeconds": 6000,
                                  "wednesdaySeconds": 6000,
                                  "thursdaySeconds": 6000,
                                  "fridaySeconds": 6000,
                                  "saturdaySeconds": 6000,
                                  "sundaySeconds": 6000
                                }
                                """.formatted(yesterday)))
                .andExpect(status().isOk());

        // - yesterday: only 3000s (< 6000s target) -> MISSED
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "%s", "startTime": "09:00", "plannedSeconds": 3000, "actualSeconds": 3000}
                                """.formatted(yesterday)))
                .andExpect(status().isCreated());

        // - today: 2 finished sessions summing to 6000s -> DONE (via live finish so it never fails SESSION_IN_FUTURE at 00:05)
        for (int i = 0; i < 2; i++) {
            MvcResult started = mockMvc.perform(post("/api/v1/focus/sessions")
                            .cookie(user.session(), user.xsrf())
                            .header("X-XSRF-TOKEN", user.xsrf().getValue())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"kind": "WORK", "plannedSeconds": 3000}
                                    """))
                    .andExpect(status().isCreated())
                    .andReturn();
            String sId = jsonMapper.readTree(started.getResponse().getContentAsString()).path("id").asString();
            mockMvc.perform(post("/api/v1/focus/sessions/" + sId + "/finish")
                            .cookie(user.session(), user.xsrf())
                            .header("X-XSRF-TOKEN", user.xsrf().getValue())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"actualSeconds": 3000}
                                    """))
                    .andExpect(status().isOk());
        }

        // MEDITATION:
        // - twoDaysAgo: skipped meditation does NOT complete habit -> MISSED
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "%s", "timeOfDay": "MORNING", "skipped": true}
                                """.formatted(twoDaysAgo)))
                .andExpect(status().isCreated());
        // - yesterday: completed meditation overrides SKIPPED -> DONE wins over SKIPPED!
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "%s", "timeOfDay": "MORNING", "skipped": false, "actualSeconds": 900}
                                """.formatted(yesterday)))
                .andExpect(status().isCreated());

        // WORKOUT:
        // - yesterday: IN_PROGRESS workout does NOT complete habit -> MISSED
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Unfinished", "kind": "STRENGTH", "date": "%s", "completed": false}
                                """.formatted(yesterday)))
                .andExpect(status().isCreated());
        // - today: COMPLETED workout completes habit -> DONE
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "kind": "STRENGTH", "date": "%s", "completed": true, "durationSeconds": 2400}
                                """.formatted(today)))
                .andExpect(status().isCreated());

        MvcResult listRes = mockMvc.perform(get("/api/v1/habits")
                        .param("from", twoDaysAgo.toString())
                        .param("to", today.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andReturn();
        JsonNode list = jsonMapper.readTree(listRes.getResponse().getContentAsString());

        // 0: Deep focus -> twoDaysAgo DONE, yesterday MISSED, today DONE (currentStreak=1, bestStreak=1)
        assertThat(list.get(0).path("name").asString()).isEqualTo("Deep focus");
        assertThat(list.get(0).path("days").get(0).path("status").asString()).isEqualTo("DONE");
        assertThat(list.get(0).path("days").get(1).path("status").asString()).isEqualTo("MISSED");
        assertThat(list.get(0).path("days").get(2).path("status").asString()).isEqualTo("DONE");
        assertThat(list.get(0).path("currentStreak").asInt()).isEqualTo(1);

        // 1: Meditate -> twoDaysAgo MISSED, yesterday DONE (won over SKIPPED!), today PENDING (currentStreak=1)
        assertThat(list.get(1).path("name").asString()).isEqualTo("Meditate");
        assertThat(list.get(1).path("days").get(0).path("status").asString()).isEqualTo("MISSED");
        assertThat(list.get(1).path("days").get(1).path("status").asString()).isEqualTo("DONE");
        assertThat(list.get(1).path("days").get(2).path("status").asString()).isEqualTo("PENDING");
        assertThat(list.get(1).path("currentStreak").asInt()).isEqualTo(1);

        // 2: Train -> twoDaysAgo MISSED, yesterday MISSED, today DONE (currentStreak=1)
        assertThat(list.get(2).path("name").asString()).isEqualTo("Train");
        assertThat(list.get(2).path("days").get(0).path("status").asString()).isEqualTo("MISSED");
        assertThat(list.get(2).path("days").get(1).path("status").asString()).isEqualTo("MISSED");
        assertThat(list.get(2).path("days").get(2).path("status").asString()).isEqualTo("DONE");
        assertThat(list.get(2).path("currentStreak").asInt()).isEqualTo(1);
    }

    @Test
    @DisplayName("Should respect user timezone day boundaries and enforce strict cross-account isolation")
    void shouldRespectUserTimezoneDayBoundaryAndIsolateAccounts() throws Exception {
        AuthSession kiritimati = registerUser("HabitEast");
        AuthSession pagoPago = registerUser("HabitWest");

        // Pacific/Kiritimati (UTC+14) and Pacific/Pago_Pago (UTC-11) are 25h apart -> always on different calendar dates
        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(kiritimati.session(), kiritimati.xsrf())
                        .header("X-XSRF-TOKEN", kiritimati.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"timezone": "Pacific/Kiritimati"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"timezone": "Pacific/Pago_Pago"}
                                """))
                .andExpect(status().isOk());

        LocalDate eastToday = LocalDate.now(ZoneId.of("Pacific/Kiritimati"));
        LocalDate westToday = LocalDate.now(ZoneId.of("Pacific/Pago_Pago"));
        assertThat(eastToday).isAfter(westToday);

        MvcResult eastCreated = mockMvc.perform(post("/api/v1/habits")
                        .cookie(kiritimati.session(), kiritimati.xsrf())
                        .header("X-XSRF-TOKEN", kiritimati.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "East habit", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.startDate").value(eastToday.toString()))
                .andReturn();
        String eastHabitId = jsonMapper.readTree(eastCreated.getResponse().getContentAsString()).path("id").asString();

        MvcResult westCreated = mockMvc.perform(post("/api/v1/habits")
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "West habit", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.startDate").value(westToday.toString()))
                .andReturn();
        String westHabitId = jsonMapper.readTree(westCreated.getResponse().getContentAsString()).path("id").asString();

        // East can mark eastToday; West cannot mark eastToday because it is in West's future!
        mockMvc.perform(put("/api/v1/habits/" + eastHabitId + "/days/" + eastToday)
                        .cookie(kiritimati.session(), kiritimati.xsrf())
                        .header("X-XSRF-TOKEN", kiritimati.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStreak").value(1));

        mockMvc.perform(put("/api/v1/habits/" + westHabitId + "/days/" + eastToday)
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("HABIT_DAY_IN_FUTURE"));

        // Cross-account isolation: West gets 404 on East's habit for PUT, DELETE, PUT day, DELETE day
        mockMvc.perform(put("/api/v1/habits/" + eastHabitId)
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Hijack", "source": "MANUAL", "scheduledDays": [1]}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("HABIT_NOT_FOUND"));

        mockMvc.perform(put("/api/v1/habits/" + eastHabitId + "/days/" + westToday)
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/habits/" + eastHabitId + "/days/" + westToday)
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue()))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/habits/" + eastHabitId)
                        .cookie(pagoPago.session(), pagoPago.xsrf())
                        .header("X-XSRF-TOKEN", pagoPago.xsrf().getValue()))
                .andExpect(status().isNotFound());

        // Owner deletes cleanly
        mockMvc.perform(delete("/api/v1/habits/" + eastHabitId)
                        .cookie(kiritimati.session(), kiritimati.xsrf())
                        .header("X-XSRF-TOKEN", kiritimati.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/habits")
                        .param("from", eastToday.toString())
                        .param("to", eastToday.toString())
                        .cookie(kiritimati.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
