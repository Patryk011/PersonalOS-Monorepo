package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "ExerciseProgressPoint", description = "Single workout performance point for an exercise progress chart.")
public record ExerciseProgressPoint(
        @Schema(description = "Workout identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID workoutId,

        @Schema(description = "Workout date (YYYY-MM-DD)", example = "2027-01-06", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Heaviest completed set weight in kg, or null for bodyweight", example = "67.50", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        BigDecimal maxWeightKg,

        @Schema(description = "Reps performed at maxWeightKg (or best set reps for bodyweight)", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        int repsAtMaxWeight,

        @Schema(description = "Number of completed sets for this exercise", example = "4", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalSets,

        @Schema(description = "Sum of completed reps for this exercise", example = "24", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalReps,

        @Schema(description = "Total volume (sum of reps * weightKg) in kg", example = "1620.00", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal totalVolumeKg
) {}
