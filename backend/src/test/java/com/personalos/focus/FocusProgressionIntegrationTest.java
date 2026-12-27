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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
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
@DisplayName("Focus progression, suggestions, peakDaySeconds, and deload weeks API")
class FocusProgressionIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";
    private static final ZoneId DEFAULT_ZONE = ZoneId.of("Europe/Warsaw");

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

    private void logManual(AuthSession user, LocalDate date, String startTime, int seconds) throws Exception {
        mockMvc.perform(post("/api/v1/focus/sessions/manual")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "%s", "startTime": "%s", "plannedSeconds": %d, "actualSeconds": %d}
                                """.formatted(date, startTime, seconds, seconds)))
                .andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Should propose INCREASE at >=85%, accept preserving peakDaySeconds, and schedule deload affecting targets/summary/daily-stats only in that week")
    void shouldSuggestIncreaseAcceptAndApplyScheduledDeloadWeek() throws Exception {
        AuthSession alice = registerUser("ProgAlice");
        AuthSession bob = registerUser("ProgBob");

        LocalDate today = LocalDate.now(DEFAULT_ZONE);
        LocalDate currentWeekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate lastWeekStart = currentWeekStart.minusWeeks(1);
        LocalDate nextWeekStart = currentWeekStart.plusWeeks(1);
        LocalDate twoWeeksAhead = currentWeekStart.plusWeeks(2);

        // Set targets effective from 3 weeks ago: Mon..Fri 15000s (75000s/week) + peakDaySeconds 36000
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "%s",
                                  "mondaySeconds": 15000,
                                  "tuesdaySeconds": 15000,
                                  "wednesdaySeconds": 15000,
                                  "thursdaySeconds": 15000,
                                  "fridaySeconds": 15000,
                                  "saturdaySeconds": 0,
                                  "sundaySeconds": 0,
                                  "peakDaySeconds": 36000
                                }
                                """.formatted(currentWeekStart.minusWeeks(3))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.peakDaySeconds").value(36000))
                .andExpect(jsonPath("$.deloadWeek").value(false));

        // Log 66000s last week (88% of 75000s -> >= 85% => INCREASE)
        for (int i = 0; i < 5; i++) {
            logManual(alice, lastWeekStart.plusDays(i), "09:00", 13200);
        }

        MvcResult progRes = mockMvc.perform(get("/api/v1/focus/progression").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lastWeek.actualSeconds").value(66000))
                .andExpect(jsonPath("$.lastWeek.targetSeconds").value(75000))
                .andExpect(jsonPath("$.suggestion.kind").value("INCREASE"))
                .andExpect(jsonPath("$.suggestion.weekStart").value(currentWeekStart.toString()))
                .andExpect(jsonPath("$.deloadWeek.scheduled").value(false))
                .andReturn();

        JsonNode prog = jsonMapper.readTree(progRes.getResponse().getContentAsString());
        String suggestionId = prog.path("suggestion").path("id").asString();
        int suggestedWeekly = prog.path("suggestion").path("weeklyTotalSeconds").asInt();
        assertThat(suggestedWeekly).isEqualTo(81000); // +2 sessions of 3000s (+8%)

        // Bob cannot accept Alice's suggestion
        mockMvc.perform(post("/api/v1/focus/progression/suggestions/" + suggestionId + "/accept")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());

        // Alice accepts -> saves targets from currentWeekStart, preserves peakDaySeconds=36000
        mockMvc.perform(post("/api/v1/focus/progression/suggestions/" + suggestionId + "/accept")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(81000))
                .andExpect(jsonPath("$.peakDaySeconds").value(36000));

        // Suggestion does not reappear this week
        mockMvc.perform(get("/api/v1/focus/progression").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestion").doesNotExist());

        // Schedule deload for nextWeekStart -> applies ~60% ONLY in nextWeekStart, not twoWeeksAhead!
        mockMvc.perform(put("/api/v1/focus/progression/deload-week")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"weekStart": "%s"}
                                """.formatted(nextWeekStart.plusDays(2))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekStart").value(nextWeekStart.toString()))
                .andExpect(jsonPath("$.scheduled").value(true));

        // targets?date= in nextWeekStart shows deloadWeek=true and reduced weeklyTotalSeconds (~60% of 81000 = 51000)
        mockMvc.perform(get("/api/v1/focus/targets")
                        .param("date", nextWeekStart.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deloadWeek").value(true))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(51000));

        // targets?date= in twoWeeksAhead stays full 81000 and deloadWeek=false
        mockMvc.perform(get("/api/v1/focus/targets")
                        .param("date", twoWeeksAhead.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deloadWeek").value(false))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(81000));

        // summary & daily-stats reflect deload target in nextWeekStart
        mockMvc.perform(get("/api/v1/focus/summary")
                        .param("date", nextWeekStart.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekPlannedSeconds").value(51000));

        mockMvc.perform(get("/api/v1/focus/daily-stats")
                        .param("from", nextWeekStart.toString())
                        .param("to", nextWeekStart.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].plannedSeconds").value(12000)); // 60% of 18000 = 10800 -> rounded to 4*3000=12000
    }

    @Test
    @DisplayName("Should propose START from first 2 weeks without targets, support dismiss, and propose DECREASE skipping deload weeks")
    void shouldSuggestStartDismissAndDecreaseSkippingDeload() throws Exception {
        LocalDate today = LocalDate.now(DEFAULT_ZONE);
        LocalDate currentWeekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        // 1. User without targets with 2 completed weeks of sessions -> START suggestion, then dismiss
        AuthSession starter = registerUser("ProgStarter");
        logManual(starter, currentWeekStart.minusWeeks(2), "09:00", 6000);
        logManual(starter, currentWeekStart.minusWeeks(1), "09:00", 12000);

        MvcResult startProg = mockMvc.perform(get("/api/v1/focus/progression").cookie(starter.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestion.kind").value("START"))
                .andExpect(jsonPath("$.suggestion.mondaySeconds").value(9000))
                .andExpect(jsonPath("$.deloadWeek").doesNotExist())
                .andReturn();
        String startSugId = jsonMapper.readTree(startProg.getResponse().getContentAsString())
                .path("suggestion").path("id").asString();

        mockMvc.perform(post("/api/v1/focus/progression/suggestions/" + startSugId + "/dismiss")
                        .cookie(starter.session(), starter.xsrf())
                        .header("X-XSRF-TOKEN", starter.xsrf().getValue()))
                .andExpect(status().isNoContent());

        // Dismissed suggestion does not come back this week
        mockMvc.perform(get("/api/v1/focus/progression").cookie(starter.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestion").doesNotExist());

        // 2. User with 2 low (<60%) non-deload weeks separated by a deload week -> DECREASE suggestion
        AuthSession lowUser = registerUser("ProgLow");
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(lowUser.session(), lowUser.xsrf())
                        .header("X-XSRF-TOKEN", lowUser.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "%s",
                                  "mondaySeconds": 18000,
                                  "tuesdaySeconds": 18000,
                                  "wednesdaySeconds": 18000,
                                  "thursdaySeconds": 18000,
                                  "fridaySeconds": 18000,
                                  "saturdaySeconds": 0,
                                  "sundaySeconds": 0
                                }
                                """.formatted(currentWeekStart.minusWeeks(4))))
                .andExpect(status().isOk());

        // Mark week -2 as deload (ignored in evaluation!)
        mockMvc.perform(put("/api/v1/focus/progression/deload-week")
                        .cookie(lowUser.session(), lowUser.xsrf())
                        .header("X-XSRF-TOKEN", lowUser.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"weekStart": "%s"}
                                """.formatted(currentWeekStart.minusWeeks(2))))
                .andExpect(status().isOk());

        // Week -3: 30000s / 90000s (33% < 60%)
        // Week -2: deload (100% full 90000s wouldn't even matter, skipped!)
        // Week -1: 30000s / 90000s (33% < 60%)
        logManual(lowUser, currentWeekStart.minusWeeks(3), "09:00", 15000);
        logManual(lowUser, currentWeekStart.minusWeeks(3).plusDays(1), "09:00", 15000);
        logManual(lowUser, currentWeekStart.minusWeeks(1), "09:00", 15000);
        logManual(lowUser, currentWeekStart.minusWeeks(1).plusDays(1), "09:00", 15000);

        mockMvc.perform(get("/api/v1/focus/progression").cookie(lowUser.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestion.kind").value("DECREASE"))
                .andExpect(jsonPath("$.suggestion.weeklyTotalSeconds").value(81000));
    }

    @Test
    @DisplayName("Should replace later mid-week target entries when accepting a progression suggestion while preserving history")
    void shouldReplaceLaterTargetsInCurrentWeekWhenAcceptingSuggestion() throws Exception {
        AuthSession user = registerUser("ProgMidWeek");

        LocalDate today = LocalDate.now(DEFAULT_ZONE);
        LocalDate currentWeekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate lastWeekStart = currentWeekStart.minusWeeks(1);
        LocalDate twoWeeksAgo = currentWeekStart.minusWeeks(2);
        LocalDate midWeek = currentWeekStart.plusDays(3);
        LocalDate endOfCurrentWeek = currentWeekStart.plusDays(6);

        // Initial targets from 2 weeks ago: Mon..Fri 15000s (75000s/week)
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "%s",
                                  "mondaySeconds": 15000,
                                  "tuesdaySeconds": 15000,
                                  "wednesdaySeconds": 15000,
                                  "thursdaySeconds": 15000,
                                  "fridaySeconds": 15000,
                                  "saturdaySeconds": 0,
                                  "sundaySeconds": 0
                                }
                                """.formatted(twoWeeksAgo)))
                .andExpect(status().isOk());

        // Last week: 66000s / 75000s (88% >= 85% -> INCREASE)
        for (int i = 0; i < 5; i++) {
            logManual(user, lastWeekStart.plusDays(i), "09:00", 13200);
        }

        // User modifies targets mid-week (both on an explicit mid-week date and without effectiveFrom -> today)
        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "effectiveFrom": "%s",
                                  "mondaySeconds": 15000,
                                  "tuesdaySeconds": 15000,
                                  "wednesdaySeconds": 15000,
                                  "thursdaySeconds": 15000,
                                  "fridaySeconds": 15000,
                                  "saturdaySeconds": 3000,
                                  "sundaySeconds": 0,
                                  "peakDaySeconds": 30000
                                }
                                """.formatted(midWeek)))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/v1/focus/targets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mondaySeconds": 15000,
                                  "tuesdaySeconds": 15000,
                                  "wednesdaySeconds": 15000,
                                  "thursdaySeconds": 15000,
                                  "fridaySeconds": 15000,
                                  "saturdaySeconds": 3000,
                                  "sundaySeconds": 3000,
                                  "peakDaySeconds": 36000
                                }
                                """))
                .andExpect(status().isOk());

        // Progression computes INCREASE on top of current week's latest targets (81000s -> +6000s = 87000s)
        MvcResult progRes = mockMvc.perform(get("/api/v1/focus/progression").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestion.kind").value("INCREASE"))
                .andReturn();
        JsonNode suggestion = jsonMapper.readTree(progRes.getResponse().getContentAsString()).path("suggestion");
        String suggestionId = suggestion.path("id").asString();
        int acceptedWeeklyTotal = suggestion.path("weeklyTotalSeconds").asInt();
        assertThat(acceptedWeeklyTotal).isGreaterThan(81000);

        // Accept suggestion -> should remove later entries in current week so accepted targets win immediately
        mockMvc.perform(post("/api/v1/focus/progression/suggestions/" + suggestionId + "/accept")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.effectiveFrom").value(currentWeekStart.toString()))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(acceptedWeeklyTotal))
                .andExpect(jsonPath("$.peakDaySeconds").value(36000));

        // GET /focus/targets (today) and at end of current week must return accepted targets, not old mid-week ones
        mockMvc.perform(get("/api/v1/focus/targets").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.effectiveFrom").value(currentWeekStart.toString()))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(acceptedWeeklyTotal))
                .andExpect(jsonPath("$.peakDaySeconds").value(36000));

        mockMvc.perform(get("/api/v1/focus/targets")
                        .param("date", endOfCurrentWeek.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.effectiveFrom").value(currentWeekStart.toString()))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(acceptedWeeklyTotal));

        // Previous week's historical targets must remain untouched
        mockMvc.perform(get("/api/v1/focus/targets")
                        .param("date", lastWeekStart.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.effectiveFrom").value(twoWeeksAgo.toString()))
                .andExpect(jsonPath("$.weeklyTotalSeconds").value(75000));
    }
}
