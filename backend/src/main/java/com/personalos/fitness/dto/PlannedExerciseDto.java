package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

@Schema(name = "PlannedExerciseDto", description = "Planned exercise prescription (sets, reps, weight) inside a weekly training plan day.")
public record PlannedExerciseDto(
        @Schema(description = "Optional exercise catalog identifier", format = "uuid", nullable = true)
        UUID exerciseId,

        @NotBlank(message = "Exercise name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String exerciseName,

        @NotNull(message = "Sets count is required")
        @Min(1) @Max(50)
        @Schema(description = "Planned number of sets", example = "4", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer sets,

        @NotNull(message = "Reps count is required")
        @Min(1) @Max(1000)
        @Schema(description = "Planned repetitions per set", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer reps,

        @DecimalMin("0.00") @DecimalMax("2000.00")
        @Schema(description = "Planned weight per set in kg, or null for bodyweight", example = "70.00", nullable = true)
        BigDecimal weightKg,

        @Schema(description = "Whether the exercise uses bodyweight", example = "false")
        Boolean bodyweight
) {
    public PlannedExerciseDto {
        if (bodyweight == null) {
            bodyweight = Boolean.FALSE;
        }
    }
}
