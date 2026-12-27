package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.UUID;

@Schema(name = "WorkoutSetResponse", description = "A recorded or planned set inside a workout.")
public record WorkoutSetResponse(
        @Schema(description = "Set identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Client-generated idempotency UUID, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID clientId,

        @Schema(description = "Exercise catalog identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID exerciseId,

        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String exerciseName,

        @Schema(description = "1-based set number", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
        int setNumber,

        @Schema(description = "Repetitions", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        int reps,

        @Schema(description = "Weight in kg, or null for bodyweight", example = "70.0", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        BigDecimal weightKg,

        @Schema(description = "Whether bodyweight", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean bodyweight,

        @Schema(description = "Whether completed", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean completed,

        @Schema(description = "Last completed weight in kg for this exercise from a prior workout, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        BigDecimal lastWeightKg,

        @Schema(description = "Last completed reps for this exercise from a prior workout, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer lastReps
) {}
