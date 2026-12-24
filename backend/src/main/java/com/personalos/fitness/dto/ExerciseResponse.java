package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "ExerciseResponse", description = "An exercise in the user's catalog.")
public record ExerciseResponse(
        @Schema(description = "Exercise identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Whether bodyweight exercise", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean bodyweight
) {}
