package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

@Schema(name = "WorkoutSetInput", description = "A single set to add or update inside a workout.")
public record WorkoutSetInput(
        @Schema(description = "Optional client-generated idempotency UUID (unique per workout)", format = "uuid", nullable = true)
        UUID clientId,

        @Schema(description = "Optional exercise catalog identifier", format = "uuid", nullable = true)
        UUID exerciseId,

        @NotBlank(message = "Exercise name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String exerciseName,

        @NotNull(message = "Set number is required")
        @Min(1) @Max(50)
        @Schema(description = "1-based set number for this exercise", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer setNumber,

        @NotNull(message = "Reps are required")
        @Min(0) @Max(1000)
        @Schema(description = "Repetitions performed", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer reps,

        @DecimalMin(value = "0.0", message = "Weight cannot be negative")
        @Schema(description = "Weight in kg (null for bodyweight)", example = "70.0", nullable = true)
        BigDecimal weightKg,

        @Schema(description = "Whether this set is bodyweight (defaults to false)", example = "false", nullable = true)
        Boolean bodyweight,

        @Schema(description = "Whether the set has been completed (defaults to true)", example = "true", nullable = true)
        Boolean completed
) {}
