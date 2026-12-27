package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(name = "ExercisePlannedPoint", description = "Planned exercise prescription for today on an exercise progress chart.")
public record ExercisePlannedPoint(
        @Schema(description = "Planned date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Planned weight per set in kg (deload-adjusted when applicable), or null for bodyweight", example = "70.00", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        BigDecimal weightKg,

        @Schema(description = "Planned repetitions per set", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        int reps,

        @Schema(description = "Planned number of sets", example = "4", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalSets,

        @Schema(description = "Planned total repetitions (totalSets * reps)", example = "24", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalReps,

        @Schema(description = "Planned total volume (totalSets * reps * weightKg) in kg", example = "1680.00", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal totalVolumeKg
) {}
