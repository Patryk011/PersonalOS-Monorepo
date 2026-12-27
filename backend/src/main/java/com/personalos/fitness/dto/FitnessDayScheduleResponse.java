package com.personalos.fitness.dto;

import com.personalos.dashboard.dto.DashboardFitnessSummary;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(name = "FitnessDayScheduleResponse", description = "Planned vs completed fitness state for one day of the week.")
public record FitnessDayScheduleResponse(
        @Schema(description = "Local date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Day's fitness summary", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardFitnessSummary summary,

        @Schema(description = "Planned exercises for this day (deload-adjusted when applicable)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlannedExerciseDto> plannedExercises
) {}
