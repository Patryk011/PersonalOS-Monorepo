package com.personalos.review.dto;

import com.personalos.common.model.Money;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.planner.dto.TaskResponse;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "WeeklyReviewResponse", description = "Cross-module weekly numbers, reflection answers, and synced next-week priorities.")
public record WeeklyReviewResponse(
        @Schema(description = "Saved review ID, or null if not yet saved", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID id,

        @Schema(description = "Start date of the reviewed week (YYYY-MM-DD)", example = "2027-01-04", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart,

        @Schema(description = "End date of the reviewed week (YYYY-MM-DD)", example = "2027-01-10", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekEnd,

        @Schema(description = "Start date of next week where chosen priorities appear in Planner", example = "2027-01-11", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate nextWeekStart,

        @Schema(description = "Total planned focus seconds for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusPlannedSeconds,

        @Schema(description = "Total actual focus seconds for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusActualSeconds,

        @Schema(description = "Completed focus work sessions in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusCompletedSessions,

        @Schema(description = "Daily focus breakdown for the 7 days of the week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FocusDayStatResponse> focusDailyStats,

        @Schema(description = "Completed meditation sessions in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int meditationCompletedSessions,

        @Schema(description = "Total planned meditation slots for the week based on scheduled meditation plan items", requiredMode = Schema.RequiredMode.REQUIRED)
        int meditationPlannedSlots,

        @Schema(description = "Total meditated seconds in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int meditationActualSeconds,

        @Schema(description = "Completed workouts in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsCompleted,

        @Schema(description = "Planned workouts in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsPlanned,

        @Schema(description = "Confirmed income during the week", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedIncome,

        @Schema(description = "Confirmed expenses during the week", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedExpenses,

        @Schema(description = "Confirmed savings contributions during the week", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedSavings,

        @Schema(description = "Largest confirmed expense in the week, or null if none", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        WeeklyReviewExpenseHighlight largestExpense,

        @Schema(description = "Confirmed income transactions recorded during the week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<WeeklyReviewIncomeItem> incomeItems,

        @Schema(description = "Reflection: wins", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String wins,

        @Schema(description = "Reflection: difficulties", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String difficulties,

        @Schema(description = "Reflection: lessons", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String lessons,

        @Schema(description = "UTC timestamp when review was completed, or null if draft/unsaved", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant completedAt,

        @Schema(description = "Saved next-week priority titles (up to 3)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<String> nextWeekPriorities,

        @Schema(description = "Live planner priority tasks for nextWeekStart", requiredMode = Schema.RequiredMode.REQUIRED)
        List<TaskResponse> nextWeekPlannerTasks
) {}
