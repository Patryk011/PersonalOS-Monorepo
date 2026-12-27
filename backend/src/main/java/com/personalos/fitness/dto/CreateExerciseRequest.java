package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "CreateExerciseRequest", description = "Add a named exercise to the user's catalog.")
public record CreateExerciseRequest(
        @NotBlank(message = "Exercise name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Whether the exercise uses bodyweight (excluded from total lifted kg)", example = "false")
        Boolean bodyweight
) {
    public CreateExerciseRequest {
        if (bodyweight == null) {
            bodyweight = Boolean.FALSE;
        }
    }
}
