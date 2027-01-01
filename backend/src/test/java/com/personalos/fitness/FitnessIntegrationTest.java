package com.personalos.fitness;

import com.personalos.fitness.model.FitnessWeeklyPlanEntity;
import com.personalos.fitness.model.WorkoutKind;
import com.personalos.fitness.repository.FitnessWeeklyPlanRepository;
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
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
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
@DisplayName("Stage 6 Fitness workouts, sets, weekly plan, and deload API")
class FitnessIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private FitnessWeeklyPlanRepository weeklyPlanRepository;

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
    @DisplayName("Should log workout with sets, calculate volume excluding bodyweight, and repeat last workout with weight hints")
    void shouldLogWorkoutAndRepeatWithLastWeightHints() throws Exception {
        AuthSession user = registerUser("FitUser");

        // Create exercise in catalog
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

        // Log completed workout on 2027-01-06: 2 sets of 6 @ 67.5 kg = 810.00 kg + 1 bodyweight pull-ups set (excluded)
        MvcResult w1Res = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2027-01-06",
                                  "completed": true,
                                  "durationSeconds": 3660,
                                  "sets": [
                                    {"exerciseId": "%s", "exerciseName": "Bench press", "setNumber": 1, "reps": 6, "weightKg": 67.5, "bodyweight": false, "completed": true},
                                    {"exerciseId": "%s", "exerciseName": "Bench press", "setNumber": 2, "reps": 6, "weightKg": 67.5, "bodyweight": false, "completed": true},
                                    {"exerciseName": "Pull-ups", "setNumber": 1, "reps": 8, "bodyweight": true, "completed": true}
                                  ]
                                }
                                """.formatted(UUID.randomUUID(), benchId, benchId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalVolumeKg").value(810.0))
                .andExpect(jsonPath("$.exerciseCount").value(2))
                .andReturn();
        String w1Id = jsonMapper.readTree(w1Res.getResponse().getContentAsString()).path("id").asString();

        // Repeat last Upper body on 2027-01-13 -> pre-fills sets as uncompleted with lastWeightKg = 67.5
        MvcResult w2Res = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2027-01-13",
                                  "completed": false,
                                  "repeatLastByTitle": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.sets.length()").value(3))
                .andExpect(jsonPath("$.sets[0].completed").value(false))
                .andExpect(jsonPath("$.sets[0].lastWeightKg").value(67.5))
                .andExpect(jsonPath("$.sets[0].lastReps").value(6))
                .andReturn();
        JsonNode w2 = jsonMapper.readTree(w2Res.getResponse().getContentAsString());
        String w2Id = w2.path("id").asString();
        assertThat(w2Id).isNotEqualTo(w1Id);

        // Finish workout -> Dashboard reflects DONE with completedWorkoutId
        mockMvc.perform(post("/api/v1/fitness/workouts/" + w2Id + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"durationSeconds": 3300, "note": "Shoulder felt good"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.status").value("DONE"))
                .andExpect(jsonPath("$.fitness.completedWorkoutId").value(w2Id));
    }

    @Test
    @DisplayName("Should manage weekly plan, recovery days, deload week flag, and isolate users")
    void shouldManageWeeklyPlanDeloadAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceFit");
        AuthSession bob = registerUser("BobFit");

        // Save weekly plan: Wed (3) = Upper body @ 17:30, Thu (4) = Recovery
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {"dayOfWeek": 3, "workoutTitle": "Upper body", "kind": "STRENGTH", "plannedTime": "17:30", "recoveryDay": false},
                                    {"dayOfWeek": 4, "workoutTitle": null, "kind": "STRENGTH", "plannedTime": null, "recoveryDay": true}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        // Mark next week (starting Monday) as deload (60%) so dates are always on/after weekly plan effectiveFrom (today)
        LocalDate deloadWeekStart = LocalDate.now(ZoneId.of("Europe/Warsaw")).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        LocalDate deloadWed = deloadWeekStart.plusDays(2);
        LocalDate deloadThu = deloadWeekStart.plusDays(3);

        mockMvc.perform(post("/api/v1/fitness/deload-weeks")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"weekStartDate": "%s", "loadPercent": 60}
                                """.formatted(deloadWeekStart)))
                .andExpect(status().isNoContent());

        // Wednesday of deload week shows planned Upper body + deloadWeek=true
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", deloadWed.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.workoutTitle").value("Upper body"))
                .andExpect(jsonPath("$.fitness.plannedTime").value("17:30"))
                .andExpect(jsonPath("$.fitness.deloadWeek").value(true));

        // Thursday of deload week shows recoveryDay=true
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", deloadThu.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.recoveryDay").value(true))
                .andExpect(jsonPath("$.fitness.deloadWeek").value(true));

        // Bob cannot access Alice's workouts
        MvcResult aliceWorkout = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "5 km run", "kind": "OTHER", "date": "2027-01-17", "completed": true, "durationSeconds": 1720, "distanceMeters": 5000}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String aliceWorkoutId = jsonMapper.readTree(aliceWorkout.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/fitness/workouts/" + aliceWorkoutId).cookie(bob.session()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("WORKOUT_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/fitness/workouts/" + aliceWorkoutId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Should sync linked plan item status and actualSeconds across workout lifecycle")
    void shouldSyncLinkedPlanItemWithWorkouts() throws Exception {
        AuthSession user = registerUser("FitPlanUser");
        String date = "2027-02-12";

        MvcResult planRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "type": "WORKOUT", "date": "%s", "startTime": "17:30", "durationSeconds": 3600}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String planItemId = jsonMapper.readTree(planRes.getResponse().getContentAsString()).path("id").asString();

        // Start in-progress workout linked to plan item -> RUNNING
        MvcResult startRes = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "kind": "STRENGTH", "date": "%s", "completed": false, "planItemId": "%s"}
                                """.formatted(date, planItemId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.planItemId").value(planItemId))
                .andReturn();
        String workoutId = jsonMapper.readTree(startRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("RUNNING"));

        // Finish workout -> DONE with actualSeconds=3420
        mockMvc.perform(post("/api/v1/fitness/workouts/" + workoutId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"durationSeconds": 3420}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planItemId").value(planItemId));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(3420));

        // Delete workout -> reverts plan item to PLANNED, actualSeconds null
        mockMvc.perform(delete("/api/v1/fitness/workouts/" + workoutId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.items[0].actualSeconds").doesNotExist());
    }

    @Test
    @DisplayName("Should edit workout metadata, resync linked plan item duration, and enforce user isolation")
    void shouldUpdateWorkoutMetadataAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceFitEdit");
        AuthSession bob = registerUser("BobFitEdit");
        String date = "2027-02-14";

        MvcResult planRes = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Morning run", "type": "WORKOUT", "date": "%s", "startTime": "07:30", "durationSeconds": 1800}
                                """.formatted(date)))
                .andExpect(status().isCreated())
                .andReturn();
        String planItemId = jsonMapper.readTree(planRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult workoutRes = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "5 km run",
                                  "kind": "OTHER",
                                  "date": "%s",
                                  "completed": true,
                                  "durationSeconds": 1700,
                                  "distanceMeters": 5000,
                                  "note": "Easy pace",
                                  "planItemId": "%s"
                                }
                                """.formatted(date, planItemId)))
                .andExpect(status().isCreated())
                .andReturn();
        String workoutId = jsonMapper.readTree(workoutRes.getResponse().getContentAsString()).path("id").asString();

        // PATCH workout fields -> updates response and linked plan item actualSeconds
        mockMvc.perform(patch("/api/v1/fitness/workouts/" + workoutId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "6 km tempo run",
                                  "date": "2027-02-15",
                                  "durationSeconds": 1950,
                                  "distanceMeters": 6000,
                                  "note": "Strong finish"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("6 km tempo run"))
                .andExpect(jsonPath("$.date").value("2027-02-15"))
                .andExpect(jsonPath("$.durationSeconds").value(1950))
                .andExpect(jsonPath("$.distanceMeters").value(6000))
                .andExpect(jsonPath("$.note").value("Strong finish"));

        mockMvc.perform(get("/api/v1/plan-items").param("date", date).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].status").value("DONE"))
                .andExpect(jsonPath("$.items[0].actualSeconds").value(1950));

        // Clear distance and note
        mockMvc.perform(patch("/api/v1/fitness/workouts/" + workoutId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clearDistance": true, "note": ""}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.distanceMeters").doesNotExist())
                .andExpect(jsonPath("$.note").doesNotExist());

        // Bob gets 404
        mockMvc.perform(patch("/api/v1/fitness/workouts/" + workoutId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Hijacked"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("WORKOUT_NOT_FOUND"));
    }

    @Test
    @DisplayName("Should default omitted bodyweight flag to false when creating an exercise")
    void shouldDefaultOmittedBodyweightToFalse() throws Exception {
        AuthSession user = registerUser("FitDefaultBw");

        mockMvc.perform(post("/api/v1/fitness/exercises")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Overhead press"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Overhead press"))
                .andExpect(jsonPath("$.bodyweight").value(false));
    }

    @Test
    @DisplayName("Should apply weekly plan only from effectiveFrom onward and preserve past weeks on updates")
    void shouldScopeWeeklyPlanByEffectiveFromAndPreserveHistory() throws Exception {
        AuthSession user = registerUser("FitPlanHistory");
        MvcResult meRes = mockMvc.perform(get("/api/v1/me").cookie(user.session()))
                .andExpect(status().isOk())
                .andReturn();
        UUID userId = UUID.fromString(jsonMapper.readTree(meRes.getResponse().getContentAsString()).path("id").asString());

        LocalDate today = LocalDate.now(ZoneId.of("Europe/Warsaw"));
        LocalDate monthAgo = today.minusWeeks(4);
        LocalDate twoWeeksAgo = today.minusWeeks(2);
        LocalDate lastWeekSameDay = today.minusWeeks(1);
        LocalDate nextWeekSameDay = today.plusWeeks(1);
        int todayDow = today.getDayOfWeek().getValue();

        // Seed an older weekly plan effective 2 weeks ago: today's weekday = "Old Lower body"
        Instant past = Instant.now().minusSeconds(86400L * 14);
        for (int dow = 1; dow <= 7; dow++) {
            weeklyPlanRepository.save(new FitnessWeeklyPlanEntity(
                    UUID.randomUUID(),
                    userId,
                    twoWeeksAgo,
                    (short) dow,
                    dow == todayDow ? "Old Lower body" : null,
                    WorkoutKind.STRENGTH,
                    dow == todayDow ? "18:00" : null,
                    false,
                    past
            ));
        }

        // Update weekly plan via API today -> effectiveFrom = today, changes today's weekday to "New Upper body"
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {"dayOfWeek": %d, "workoutTitle": "New Upper body", "kind": "STRENGTH", "plannedTime": "17:30", "recoveryDay": false}
                                  ]
                                }
                                """.formatted(todayDow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].workoutTitle").value("New Upper body"));

        // 1. Date before first plan (4 weeks ago) -> no plan, not PLANNED, recoveryDay=false
        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", monthAgo.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plannedWorkoutsInWeek").value(0))
                .andExpect(jsonPath("$.today.workoutTitle").value(nullValue()))
                .andExpect(jsonPath("$.today.status").value(nullValue()))
                .andExpect(jsonPath("$.today.recoveryDay").value(false));

        // 2. Last week (after first plan, before today's update) -> preserves "Old Lower body"
        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", lastWeekSameDay.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today.workoutTitle").value("Old Lower body"))
                .andExpect(jsonPath("$.today.plannedTime").value("18:00"))
                .andExpect(jsonPath("$.today.status").value("PLANNED"));

        // 3. Today and next week -> uses "New Upper body"
        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", today.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today.workoutTitle").value("New Upper body"))
                .andExpect(jsonPath("$.today.status").value("PLANNED"));

        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", nextWeekSameDay.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today.workoutTitle").value("New Upper body"));

        // 4. Clearing weekly plan today -> GET /weekly-plan empty, next week has no plan, last week STILL has "Old Lower body"
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"days": []}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", nextWeekSameDay.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plannedWorkoutsInWeek").value(0))
                .andExpect(jsonPath("$.today.workoutTitle").value(nullValue()))
                .andExpect(jsonPath("$.today.recoveryDay").value(false));

        mockMvc.perform(get("/api/v1/fitness/summary")
                        .param("date", lastWeekSameDay.toString())
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.today.workoutTitle").value("Old Lower body"));
    }

    @Test
    @DisplayName("Should scale repeatLastByTitle weights in deload week, skip deload workouts as source, and count only completed exercises")
    void shouldScaleRepeatWeightsInDeloadSkipDeloadSourceAndCountCompletedExercisesOnly() throws Exception {
        AuthSession user = registerUser("FitDeloadRepeat");

        // 1. Normal completed workout on Wed 2027-01-13: Bench 60kg, OHP 70kg, Pull-ups bodyweight
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2027-01-13",
                                  "completed": true,
                                  "durationSeconds": 3600,
                                  "sets": [
                                    {"exerciseName": "Bench press", "setNumber": 1, "reps": 6, "weightKg": 60.0, "bodyweight": false, "completed": true},
                                    {"exerciseName": "Overhead press", "setNumber": 1, "reps": 8, "weightKg": 70.0, "bodyweight": false, "completed": true},
                                    {"exerciseName": "Pull-ups", "setNumber": 1, "reps": 8, "bodyweight": true, "completed": true}
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.exerciseCount").value(3));

        // 2. Mark week starting Mon 2027-01-18 as 60% deload
        mockMvc.perform(post("/api/v1/fitness/deload-weeks")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"weekStartDate": "2027-01-18", "loadPercent": 60}
                                """))
                .andExpect(status().isNoContent());

        // 3. Repeat Upper body during deload week (Wed 2027-01-20) -> 60*0.6=36->35.0, 70*0.6=42->42.5, exerciseCount=0
        MvcResult deloadRes = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2027-01-20",
                                  "completed": false,
                                  "repeatLastByTitle": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.exerciseCount").value(0))
                .andExpect(jsonPath("$.sets.length()").value(3))
                .andExpect(jsonPath("$.sets[0].weightKg").value(35.0))
                .andExpect(jsonPath("$.sets[1].weightKg").value(42.5))
                .andExpect(jsonPath("$.sets[2].bodyweight").value(true))
                .andExpect(jsonPath("$.sets[2].weightKg").value(nullValue()))
                .andReturn();
        JsonNode deloadWorkout = jsonMapper.readTree(deloadRes.getResponse().getContentAsString());
        String deloadWorkoutId = deloadWorkout.path("id").asString();
        String firstSetId = deloadWorkout.path("sets").get(0).path("id").asString();

        // Mark only Bench press set completed -> exerciseCount becomes 1 (ignoring uncompleted OHP and Pull-ups)
        mockMvc.perform(patch("/api/v1/fitness/workouts/" + deloadWorkoutId + "/sets/" + firstSetId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"exerciseName": "Bench press", "setNumber": 1, "reps": 6, "weightKg": 35.0, "bodyweight": false, "completed": true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exerciseCount").value(1));

        mockMvc.perform(post("/api/v1/fitness/workouts/" + deloadWorkoutId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"durationSeconds": 2400}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exerciseCount").value(1));

        // 4. Next normal week (Wed 2027-01-27) -> skips deload workout and copies full weights from 2027-01-13
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Upper body",
                                  "kind": "STRENGTH",
                                  "date": "2027-01-27",
                                  "completed": false,
                                  "repeatLastByTitle": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.exerciseCount").value(0))
                .andExpect(jsonPath("$.sets[0].weightKg").value(60.0))
                .andExpect(jsonPath("$.sets[1].weightKg").value(70.0))
                .andExpect(jsonPath("$.sets[2].bodyweight").value(true));
    }

    @Test
    @DisplayName("Should expose activeWorkoutId in fitness summary and compute startedAt/endedAt from startTime on completed workouts")
    void shouldExposeActiveWorkoutIdAndUseStartTimeForCompletedWorkouts() throws Exception {
        AuthSession user = registerUser("FitActiveAndStart");

        // Initially no active workout
        mockMvc.perform(get("/api/v1/fitness/summary").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeWorkoutId").value(nullValue()));

        // Start in-progress workout -> activeWorkoutId populated
        MvcResult started = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Upper body", "kind": "STRENGTH", "completed": false}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String activeId = jsonMapper.readTree(started.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/fitness/summary").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeWorkoutId").value(activeId));

        // Finish workout -> activeWorkoutId returns to null
        mockMvc.perform(post("/api/v1/fitness/workouts/" + activeId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"durationSeconds": 1800}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/fitness/summary").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeWorkoutId").value(nullValue()));

        // Completed workout with startTime="17:30" on 2027-01-06 (Europe/Warsaw UTC+1) + durationSeconds=3660
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Evening run",
                                  "kind": "OTHER",
                                  "date": "2027-01-06",
                                  "startTime": "17:30",
                                  "completed": true,
                                  "durationSeconds": 3660
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.startedAt").value("2027-01-06T16:30:00Z"))
                .andExpect(jsonPath("$.endedAt").value("2027-01-06T17:31:00Z"));

        // Invalid startTime rejected
        mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Bad time",
                                  "kind": "OTHER",
                                  "date": "2027-01-06",
                                  "startTime": "25:99",
                                  "completed": true,
                                  "durationSeconds": 600
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("Should move a single planned workout to another date without altering the recurring weekly plan")
    void shouldMoveSinglePlannedWorkoutWithoutChangingWeeklyPlan() throws Exception {
        AuthSession alice = registerUser("FitMoveAlice");
        AuthSession bob = registerUser("FitMoveBob");

        // Weekly plan: Wed (3) = Upper body @ 17:30, Thu (4) = Recovery, Fri (5) = Full body @ 17:30
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {"dayOfWeek": 3, "workoutTitle": "Upper body", "kind": "STRENGTH", "plannedTime": "17:30", "recoveryDay": false},
                                    {"dayOfWeek": 4, "workoutTitle": null, "kind": "STRENGTH", "plannedTime": null, "recoveryDay": true},
                                    {"dayOfWeek": 5, "workoutTitle": "Full body", "kind": "STRENGTH", "plannedTime": "17:30", "recoveryDay": false}
                                  ]
                                }
                                """))
                .andExpect(status().isOk());

        // Use upcoming Wed/Thu/Fri so dates are always on/after weekly plan effectiveFrom (today)
        LocalDate wed = LocalDate.now(ZoneId.of("Europe/Warsaw")).with(TemporalAdjusters.next(DayOfWeek.WEDNESDAY));
        LocalDate thu = wed.plusDays(1);
        LocalDate fri = wed.plusDays(2);
        LocalDate nextWed = wed.plusWeeks(1);

        // Move Wed -> Thu @ 18:15
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "%s", "toDate": "%s", "plannedTime": "18:15"}
                                """.formatted(wed, thu)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(thu.toString()))
                .andExpect(jsonPath("$.summary.workoutTitle").value("Upper body"))
                .andExpect(jsonPath("$.summary.plannedTime").value("18:15"))
                .andExpect(jsonPath("$.summary.status").value("PLANNED"));

        // Wed becomes recovery day; Thu has Upper body; Dashboard reflects both
        mockMvc.perform(get("/api/v1/dashboard").param("date", wed.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.recoveryDay").value(true))
                .andExpect(jsonPath("$.fitness.workoutTitle").value(nullValue()));

        mockMvc.perform(get("/api/v1/dashboard").param("date", thu.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.workoutTitle").value("Upper body"))
                .andExpect(jsonPath("$.fitness.plannedTime").value("18:15"));

        // Next week Wed still has Upper body @ 17:30 (recurring plan untouched)
        mockMvc.perform(get("/api/v1/dashboard").param("date", nextWed.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fitness.workoutTitle").value("Upper body"))
                .andExpect(jsonPath("$.fitness.plannedTime").value("17:30"));

        // Moving onto occupied Fri -> 409 TARGET_DATE_HAS_WORKOUT
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "%s", "toDate": "%s"}
                                """.formatted(thu, fri)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("TARGET_DATE_HAS_WORKOUT"));

        // Bob has no planned workout on Wed -> 404
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "%s", "toDate": "%s"}
                                """.formatted(wed, thu)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PLANNED_WORKOUT_NOT_FOUND"));
    }

    @Test
    @DisplayName("Should persist planned exercises in weekly plan, scale them in deload, preserve on move, and expose plannedToday in exercise progress")
    void shouldPersistPlannedExercisesAndExposePlannedTodayInProgress() throws Exception {
        AuthSession user = registerUser("FitPlannedEx");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Warsaw"));
        int todayDow = today.getDayOfWeek().getValue();
        LocalDate tomorrow = today.plusDays(1);
        int tomorrowDow = tomorrow.getDayOfWeek().getValue();

        MvcResult benchRes = mockMvc.perform(post("/api/v1/fitness/exercises")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Bench press", "bodyweight": false}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String benchId = jsonMapper.readTree(benchRes.getResponse().getContentAsString()).path("id").asString();

        // Save weekly plan with planned exercises on today's weekday and recovery on tomorrow's weekday
        mockMvc.perform(put("/api/v1/fitness/weekly-plan")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "days": [
                                    {
                                      "dayOfWeek": %d,
                                      "workoutTitle": "Upper body",
                                      "kind": "STRENGTH",
                                      "plannedTime": "17:30",
                                      "recoveryDay": false,
                                      "exercises": [
                                        {"exerciseId": "%s", "exerciseName": "Bench press", "sets": 4, "reps": 6, "weightKg": 70.0, "bodyweight": false},
                                        {"exerciseName": "Pull-ups", "sets": 3, "reps": 8, "bodyweight": true}
                                      ]
                                    },
                                    {
                                      "dayOfWeek": %d,
                                      "workoutTitle": null,
                                      "kind": "STRENGTH",
                                      "plannedTime": null,
                                      "recoveryDay": true
                                    }
                                  ]
                                }
                                """.formatted(todayDow, benchId, tomorrowDow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.dayOfWeek==%d)].exercises[0].exerciseName".formatted(todayDow))
                        .value(org.hamcrest.Matchers.contains("Bench press")));

        // GET /fitness/summary exposes plannedExercises on today's slot
        mockMvc.perform(get("/api/v1/fitness/summary").param("date", today.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekSchedule[?(@.date=='%s')].plannedExercises[0].weightKg".formatted(today))
                        .value(org.hamcrest.Matchers.contains(70.0)))
                .andExpect(jsonPath("$.weekSchedule[?(@.date=='%s')].plannedExercises[1].bodyweight".formatted(today))
                        .value(org.hamcrest.Matchers.contains(true)));

        // GET /fitness/exercises/{benchId}/progress includes plannedToday (70 kg x 4x6 = 1680 kg)
        mockMvc.perform(get("/api/v1/fitness/exercises/" + benchId + "/progress").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plannedToday.date").value(today.toString()))
                .andExpect(jsonPath("$.plannedToday.weightKg").value(70.0))
                .andExpect(jsonPath("$.plannedToday.reps").value(6))
                .andExpect(jsonPath("$.plannedToday.totalSets").value(4))
                .andExpect(jsonPath("$.plannedToday.totalReps").value(24))
                .andExpect(jsonPath("$.plannedToday.totalVolumeKg").value(1680.0));

        // Move today's workout to tomorrow -> today no longer has plannedToday, tomorrow carries plannedExercises!
        mockMvc.perform(post("/api/v1/fitness/schedule/move")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fromDate": "%s", "toDate": "%s"}
                                """.formatted(today, tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plannedExercises.length()").value(2))
                .andExpect(jsonPath("$.plannedExercises[0].weightKg").value(70.0));

        mockMvc.perform(get("/api/v1/fitness/exercises/" + benchId + "/progress").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plannedToday").value(nullValue()));
    }

    @Test
    @DisplayName("Should handle workout set clientId idempotently sequentially, concurrently, across workouts, and when omitted")
    void shouldHandleWorkoutSetClientIdIdempotently() throws Exception {
        AuthSession user = registerUser("FitSetClientId");

        // Start two workouts
        MvcResult w1Res = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Push A", "kind": "STRENGTH", "date": "2027-01-12"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String workout1Id = jsonMapper.readTree(w1Res.getResponse().getContentAsString()).path("id").asString();

        MvcResult w2Res = mockMvc.perform(post("/api/v1/fitness/workouts")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Push B", "kind": "STRENGTH", "date": "2027-01-13"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String workout2Id = jsonMapper.readTree(w2Res.getResponse().getContentAsString()).path("id").asString();

        // 1. Sequential duplicate POST with same clientId -> 200, single set, existing set unmodified
        UUID seqClientId = UUID.randomUUID();
        MvcResult firstSetRes = mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "exerciseName": "Bench press",
                                  "setNumber": 1,
                                  "reps": 8,
                                  "weightKg": 75.0,
                                  "completed": true
                                }
                                """.formatted(seqClientId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(1))
                .andExpect(jsonPath("$.sets[0].clientId").value(seqClientId.toString()))
                .andExpect(jsonPath("$.sets[0].reps").value(8))
                .andReturn();
        String firstSetId = jsonMapper.readTree(firstSetRes.getResponse().getContentAsString())
                .path("sets").get(0).path("id").asString();

        mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "exerciseName": "Bench press",
                                  "setNumber": 1,
                                  "reps": 12,
                                  "weightKg": 90.0,
                                  "completed": true
                                }
                                """.formatted(seqClientId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(1))
                .andExpect(jsonPath("$.sets[0].id").value(firstSetId))
                .andExpect(jsonPath("$.sets[0].clientId").value(seqClientId.toString()))
                .andExpect(jsonPath("$.sets[0].reps").value(8))
                .andExpect(jsonPath("$.sets[0].weightKg").value(75.0));

        // 2. Same clientId in a DIFFERENT workout -> both sets exist independently
        mockMvc.perform(post("/api/v1/fitness/workouts/" + workout2Id + "/sets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "clientId": "%s",
                                  "exerciseName": "Bench press",
                                  "setNumber": 1,
                                  "reps": 6,
                                  "weightKg": 80.0,
                                  "completed": true
                                }
                                """.formatted(seqClientId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(1))
                .andExpect(jsonPath("$.sets[0].clientId").value(seqClientId.toString()))
                .andExpect(jsonPath("$.sets[0].reps").value(6));

        // 3. Two concurrent POSTs with the same clientId on the same workout -> both return 200, only 1 new set created
        UUID concurrentClientId = UUID.randomUUID();
        String concurrentBody = """
                {
                  "clientId": "%s",
                  "exerciseName": "Bench press",
                  "setNumber": 2,
                  "reps": 8,
                  "weightKg": 75.0,
                  "completed": true
                }
                """.formatted(concurrentClientId);

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<Integer> f1 = pool.submit(() -> {
                ready.countDown();
                start.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                                .cookie(user.session(), user.xsrf())
                                .header("X-XSRF-TOKEN", user.xsrf().getValue())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(concurrentBody))
                        .andReturn().getResponse().getStatus();
            });
            Future<Integer> f2 = pool.submit(() -> {
                ready.countDown();
                start.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                                .cookie(user.session(), user.xsrf())
                                .header("X-XSRF-TOKEN", user.xsrf().getValue())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(concurrentBody))
                        .andReturn().getResponse().getStatus();
            });
            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            assertThat(f1.get(10, TimeUnit.SECONDS)).isEqualTo(200);
            assertThat(f2.get(10, TimeUnit.SECONDS)).isEqualTo(200);
        } finally {
            pool.shutdownNow();
        }

        // Workout 1 now has exactly 2 sets (seqClientId + concurrentClientId)
        mockMvc.perform(get("/api/v1/fitness/workouts/" + workout1Id).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(2))
                .andExpect(jsonPath("$.sets[1].clientId").value(concurrentClientId.toString()));

        // 4. Without clientId -> multiple sets still allowed as before, clientId is null in response
        mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"exerciseName": "Bench press", "setNumber": 3, "reps": 7, "weightKg": 75.0}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(3))
                .andExpect(jsonPath("$.sets[2].clientId").value(nullValue()));

        mockMvc.perform(post("/api/v1/fitness/workouts/" + workout1Id + "/sets")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"exerciseName": "Bench press", "setNumber": 4, "reps": 6, "weightKg": 75.0}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sets.length()").value(4))
                .andExpect(jsonPath("$.sets[3].clientId").value(nullValue()));
    }
}
