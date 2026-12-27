package com.personalos.fitness.dto;

import com.personalos.dashboard.dto.DashboardFitnessSummary;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "FitnessOverviewResponse", description = "Fitness Dashboard overview: today's workout/recovery status, weekly schedule, deload load %, and recent workouts.")
public record FitnessOverviewResponse(
        @Schema(description = "Requested local date", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Currently in-progress workout identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID activeWorkoutId,

        @Schema(description = "Today's fitness summary", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardFitnessSummary today,

        @Schema(description = "Week start date inclusive", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekFrom,

        @Schema(description = "Week end date inclusive", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekTo,

        @Schema(description = "Whether the week is marked as a deload week", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean deloadWeek,

        @Schema(description = "Planned load percentage for the week (100 normally, e.g. 60 on deload)", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekLoadPercent,

        @Schema(description = "Planned workouts in this week", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedWorkoutsInWeek,

        @Schema(description = "Completed workouts in this week", requiredMode = Schema.RequiredMode.REQUIRED)
        int completedWorkoutsInWeek,

        @Schema(description = "7-day schedule for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FitnessDayScheduleResponse> weekSchedule,

        @Schema(description = "Recent completed workouts", requiredMode = Schema.RequiredMode.REQUIRED)
        List<WorkoutResponse> recentWorkouts
) {}
