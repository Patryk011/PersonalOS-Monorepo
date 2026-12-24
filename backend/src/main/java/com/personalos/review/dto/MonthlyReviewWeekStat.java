package com.personalos.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "MonthlyReviewWeekStat", description = "Single week slice inside a Monthly Review.")
public record MonthlyReviewWeekStat(
        @Schema(description = "Start date of the week (YYYY-MM-DD)", example = "2026-12-07", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart,

        @Schema(description = "Actual focused seconds during the portion of this week inside the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusSeconds,

        @Schema(description = "Actual meditated seconds during the portion of this week inside the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int meditationSeconds,

        @Schema(description = "Completed workouts during the portion of this week inside the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsCompleted,

        @Schema(description = "Planned workouts for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsPlanned
) {}
