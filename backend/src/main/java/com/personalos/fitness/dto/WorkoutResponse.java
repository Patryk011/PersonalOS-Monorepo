package com.personalos.fitness.dto;

import com.personalos.fitness.model.WorkoutKind;
import com.personalos.fitness.model.WorkoutStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "WorkoutResponse", description = "A strength workout or other physical activity with its sets and total volume.")
public record WorkoutResponse(
        @Schema(description = "Workout identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Workout title", example = "Upper body", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Workout kind", requiredMode = Schema.RequiredMode.REQUIRED)
        WorkoutKind kind,

        @Schema(description = "Workout status", requiredMode = Schema.RequiredMode.REQUIRED)
        WorkoutStatus status,

        @Schema(description = "Local workout date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "UTC start timestamp", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant startedAt,

        @Schema(description = "UTC end timestamp, or null if in progress", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant endedAt,

        @Schema(description = "Duration in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int durationSeconds,

        @Schema(description = "Distance in meters, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer distanceMeters,

        @Schema(description = "Total completed lifted weight in kg (excludes bodyweight sets)", example = "4560.00", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal totalVolumeKg,

        @Schema(description = "Number of distinct exercises logged", requiredMode = Schema.RequiredMode.REQUIRED)
        int exerciseCount,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID planItemId,

        @Schema(description = "Optional workout note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note,

        @Schema(description = "Sets ordered by exercise and set number", requiredMode = Schema.RequiredMode.REQUIRED)
        List<WorkoutSetResponse> sets
) {}
