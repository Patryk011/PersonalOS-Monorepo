package com.personalos;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("OpenAPI contract verification and export")
class OpenApiExportTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Test
    @DisplayName("Should expose valid OpenAPI spec with required fields, named enums, and unique operationIds")
    void shouldExportAndVerifyOpenApiContract() throws Exception {
        MvcResult result = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn();

        String rawJson = result.getResponse().getContentAsString(StandardCharsets.UTF_8);
        JsonNode root = jsonMapper.readTree(rawJson);

        JsonNode paths = root.path("paths");
        assertThat(paths.has("/api/v1/auth/csrf")).isTrue();
        assertThat(paths.has("/api/v1/auth/register")).isTrue();
        assertThat(paths.has("/api/v1/auth/login")).isTrue();
        assertThat(paths.has("/api/v1/auth/logout")).isTrue();
        assertThat(paths.has("/api/v1/auth/password-reset")).isTrue();
        assertThat(paths.has("/api/v1/auth/password-reset/confirm")).isTrue();
        assertThat(paths.has("/api/v1/me")).isTrue();
        assertThat(paths.has("/api/v1/me/settings")).isTrue();
        assertThat(paths.has("/api/v1/me/password")).isTrue();
        assertThat(paths.has("/api/v1/me/export")).isTrue();
        assertThat(paths.has("/api/v1/dashboard")).isTrue();
        assertThat(paths.has("/api/v1/tasks")).isTrue();
        assertThat(paths.has("/api/v1/tasks/{id}")).isTrue();
        assertThat(paths.has("/api/v1/plan-items")).isTrue();
        assertThat(paths.has("/api/v1/plan-items/{id}")).isTrue();
        assertThat(paths.has("/api/v1/plan-items/import")).isTrue();
        assertThat(paths.has("/api/v1/day-templates")).isTrue();
        assertThat(paths.has("/api/v1/day-templates/{id}")).isTrue();
        assertThat(paths.has("/api/v1/day-templates/{id}/apply")).isTrue();
        assertThat(paths.has("/api/v1/calendar")).isTrue();
        assertThat(paths.has("/api/v1/focus/summary")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/active")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/manual")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/{id}/pause")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/{id}/resume")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/{id}/finish")).isTrue();
        assertThat(paths.has("/api/v1/focus/sessions/{id}/cancel")).isTrue();
        assertThat(paths.has("/api/v1/focus/targets")).isTrue();
        assertThat(paths.has("/api/v1/meditation/summary")).isTrue();
        assertThat(paths.has("/api/v1/meditation/sessions")).isTrue();
        assertThat(paths.has("/api/v1/meditation/sessions/log")).isTrue();
        assertThat(paths.has("/api/v1/meditation/sessions/{id}/finish")).isTrue();
        assertThat(paths.has("/api/v1/fitness/summary")).isTrue();
        assertThat(paths.has("/api/v1/fitness/workouts")).isTrue();
        assertThat(paths.has("/api/v1/fitness/weekly-plan")).isTrue();
        assertThat(paths.has("/api/v1/fitness/deload-weeks")).isTrue();
        assertThat(paths.has("/api/v1/fitness/schedule/move")).isTrue();
        assertThat(paths.has("/api/v1/fitness/schedule/overrides/{date}")).isTrue();
        assertThat(paths.has("/api/v1/finance/summary")).isTrue();
        assertThat(paths.has("/api/v1/finance/transactions")).isTrue();
        assertThat(paths.has("/api/v1/finance/planned-payments")).isTrue();
        assertThat(paths.has("/api/v1/finance/planned-payments/{id}/reopen")).isTrue();
        assertThat(paths.has("/api/v1/finance/savings-goals")).isTrue();
        assertThat(paths.has("/api/v1/finance/savings-goals/{goalId}/contributions/{id}")).isTrue();
        assertThat(paths.has("/api/v1/weekly-reviews")).isTrue();
        assertThat(paths.has("/api/v1/weekly-reviews/{weekStart}")).isTrue();
        assertThat(paths.has("/api/v1/weekly-reviews/history")).isTrue();
        assertThat(paths.has("/api/v1/focus/daily-stats")).isTrue();
        assertThat(paths.has("/api/v1/focus/hourly-stats")).isTrue();
        assertThat(paths.has("/api/v1/focus/progression")).isTrue();
        assertThat(paths.has("/api/v1/focus/progression/suggestions/{id}/accept")).isTrue();
        assertThat(paths.has("/api/v1/focus/progression/suggestions/{id}/dismiss")).isTrue();
        assertThat(paths.has("/api/v1/focus/progression/deload-week")).isTrue();
        assertThat(paths.has("/api/v1/fitness/exercises/{id}/progress")).isTrue();
        assertThat(paths.has("/api/v1/finance/reports/yearly")).isTrue();
        assertThat(paths.has("/api/v1/finance/reports/category-trends")).isTrue();
        assertThat(paths.has("/api/v1/monthly-reviews")).isTrue();
        assertThat(paths.has("/api/v1/audio-tracks")).isTrue();
        assertThat(paths.has("/api/v1/habits")).isTrue();
        assertThat(paths.has("/api/v1/habits/{id}")).isTrue();
        assertThat(paths.has("/api/v1/habits/{id}/days/{date}")).isTrue();
        assertThat(paths.has("/api/v1/push-subscriptions")).isTrue();
        assertThat(paths.has("/api/v1/push-subscriptions/remove")).isTrue();
        assertThat(paths.has("/internal/daily-reminder")).isFalse();
        assertThat(paths.path("/api/v1/push-subscriptions").path("get").path("operationId").asString()).isEqualTo("getPushConfig");
        assertThat(paths.path("/api/v1/push-subscriptions").path("put").path("operationId").asString()).isEqualTo("savePushSubscription");
        assertThat(paths.path("/api/v1/push-subscriptions/remove").path("post").path("operationId").asString()).isEqualTo("removePushSubscription");
        assertThat(paths.path("/api/v1/habits").path("get").path("operationId").asString()).isEqualTo("listHabits");
        assertThat(paths.path("/api/v1/habits").path("post").path("operationId").asString()).isEqualTo("createHabit");
        assertThat(paths.path("/api/v1/habits/{id}").path("put").path("operationId").asString()).isEqualTo("updateHabit");
        assertThat(paths.path("/api/v1/habits/{id}").path("delete").path("operationId").asString()).isEqualTo("deleteHabit");
        assertThat(paths.path("/api/v1/habits/{id}/days/{date}").path("put").path("operationId").asString()).isEqualTo("setHabitDay");
        assertThat(paths.path("/api/v1/habits/{id}/days/{date}").path("delete").path("operationId").asString()).isEqualTo("clearHabitDay");

        Set<String> operationIds = new HashSet<>();
        paths.properties().forEach(pathEntry ->
                pathEntry.getValue().properties().forEach(methodEntry -> {
                    String opId = methodEntry.getValue().path("operationId").asString();
                    assertThat(opId).as("operationId for %s %s", methodEntry.getKey(), pathEntry.getKey()).isNotBlank();
                    assertThat(operationIds.add(opId)).as("Duplicate operationId: %s", opId).isTrue();
                })
        );

        JsonNode schemas = root.path("components").path("schemas");
        assertThat(schemas.has("CsrfToken")).isFalse();
        assertThat(schemas.has("ThemeMode")).isTrue();
        assertThat(schemas.has("AppModule")).isTrue();
        assertThat(schemas.has("WeekStartDay")).isTrue();
        assertThat(schemas.has("PlanItemType")).isTrue();
        assertThat(schemas.has("PlanItemStatus")).isTrue();
        assertThat(schemas.has("TaskStatus")).isTrue();
        assertThat(schemas.has("ActiveSessionKind")).isTrue();
        assertThat(schemas.has("ActiveSessionStatus")).isTrue();
        assertThat(schemas.has("PlannedPaymentStatus")).isTrue();
        assertThat(schemas.has("FocusSessionKind")).isTrue();
        assertThat(schemas.has("FocusSessionStatus")).isTrue();
        assertThat(schemas.has("MeditationTimeOfDay")).isTrue();
        assertThat(schemas.has("MeditationSessionStatus")).isTrue();
        assertThat(schemas.has("MeditationSlotStatus")).isTrue();
        assertThat(schemas.has("WorkoutKind")).isTrue();
        assertThat(schemas.has("WorkoutStatus")).isTrue();
        assertThat(schemas.has("TransactionType")).isTrue();
        assertThat(schemas.has("DashboardResponse")).isTrue();
        schemas.properties().forEach(entry ->
                assertThat(entry.getValue().path("nullable").asBoolean(false))
                        .as("Top-level component schema %s must not be nullable", entry.getKey())
                        .isFalse()
        );
        assertThat(schemas.has("UserProfileResponse")).isTrue();
        assertThat(schemas.has("UserSettingsResponse")).isTrue();
        assertThat(schemas.has("ApiProblemDetail")).isTrue();
        assertThat(schemas.path("UserProfileResponse").path("required").size()).isEqualTo(5);
        assertThat(schemas.path("UserSettingsResponse").path("required").size()).isEqualTo(11);
        assertThat(schemas.path("DashboardResponse").path("required").size()).isEqualTo(15);
        assertThat(schemas.has("NotificationPreferences")).isTrue();
        assertThat(schemas.has("ImportPlanItemsRequest")).isTrue();
        assertThat(schemas.has("ImportPlanItem")).isTrue();
        assertThat(schemas.has("ImportPlanItemsResponse")).isTrue();
        assertThat(schemas.path("CalendarDayResponse").path("required").size()).isEqualTo(3);
        assertThat(schemas.has("UpdateRecurringExpenseRequest")).isTrue();
        assertThat(schemas.has("UpdateIncomeSourceRequest")).isTrue();
        assertThat(schemas.has("UpdateSavingsGoalRequest")).isTrue();
        assertThat(schemas.has("UpdateSavingsContributionRequest")).isTrue();
        assertThat(schemas.has("UpdateCategoryRequest")).isTrue();
        assertThat(schemas.has("UpdateWorkoutRequest")).isTrue();
        assertThat(schemas.has("AudioLibraryResponse")).isTrue();
        assertThat(schemas.has("AudioTrackResponse")).isTrue();
        assertThat(schemas.has("HabitSource")).isTrue();
        assertThat(schemas.has("HabitDayStatus")).isTrue();
        assertThat(schemas.has("HabitDayResponse")).isTrue();
        assertThat(schemas.has("HabitResponse")).isTrue();
        assertThat(schemas.has("SaveHabitRequest")).isTrue();
        assertThat(schemas.has("SetHabitDayRequest")).isTrue();
        assertThat(schemas.has("PushConfigResponse")).isTrue();
        assertThat(schemas.has("SavePushSubscriptionRequest")).isTrue();
        assertThat(schemas.has("RemovePushSubscriptionRequest")).isTrue();
        assertThat(schemas.path("PushConfigResponse").path("required").size()).isEqualTo(1);
        assertThat(schemas.path("PushConfigResponse").path("properties").path("publicKey").path("nullable").asBoolean(false)).isTrue();
        assertThat(schemas.path("SavePushSubscriptionRequest").path("required").size()).isEqualTo(3);
        assertThat(schemas.path("RemovePushSubscriptionRequest").path("required").size()).isEqualTo(1);
        assertThat(schemas.path("HabitResponse").path("required").size()).isEqualTo(8);
        assertThat(schemas.path("SaveHabitRequest").path("required").size()).isEqualTo(3);
        assertThat(schemas.path("SetHabitDayRequest").path("required").size()).isEqualTo(1);
        assertThat(schemas.path("SetHabitDayRequest").path("properties").path("status").path("enum").size()).isEqualTo(2);
        assertThat(schemas.has("MovePlannedWorkoutRequest")).isTrue();
        assertThat(schemas.has("PlannedExerciseDto")).isTrue();
        assertThat(schemas.has("ExercisePlannedPoint")).isTrue();
        assertThat(schemas.has("WeeklyReviewExpenseHighlight")).isTrue();
        assertThat(schemas.has("WeeklyReviewIncomeItem")).isTrue();
        assertThat(schemas.has("FocusHourStatResponse")).isTrue();
        assertThat(schemas.has("FocusProgressionSuggestionKind")).isTrue();
        assertThat(schemas.has("FocusProgressionResponse")).isTrue();
        assertThat(schemas.has("FocusProgressionSuggestionResponse")).isTrue();
        assertThat(schemas.has("FocusDeloadWeekResponse")).isTrue();
        assertThat(schemas.path("AudioLibraryResponse").path("required").size()).isEqualTo(2);
        assertThat(schemas.path("AudioTrackResponse").path("required").size()).isEqualTo(8);
        JsonNode activeSessionProp = schemas.path("DashboardResponse").path("properties").path("activeSession");
        assertThat(activeSessionProp.path("nullable").asBoolean(false)).isTrue();
        assertThat(activeSessionProp.path("allOf").get(0).path("$ref").asString())
                .isEqualTo("#/components/schemas/DashboardActiveSession");

        String formatted = jsonMapper.writerWithDefaultPrettyPrinter().writeValueAsString(root) + "\n";
        Path outputPath = Path.of("openapi.json");
        if (Boolean.getBoolean("openapi.export") || !Files.exists(outputPath)) {
            Files.writeString(outputPath, formatted, StandardCharsets.UTF_8);
        } else {
            String committed = Files.readString(outputPath, StandardCharsets.UTF_8);
            assertThat(committed)
                    .as("Committed backend/openapi.json is out of date; run mvn test -Dopenapi.export=true")
                    .isEqualTo(formatted);
        }
    }
}
