package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

@Schema(name = "ExerciseProgressResponse", description = "Chronological weight and volume progression for one exercise.")
public record ExerciseProgressResponse(
        @Schema(description = "Exercise identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID exerciseId,

        @Schema(description = "Exercise name", example = "Bench press", requiredMode = Schema.RequiredMode.REQUIRED)
        String exerciseName,

        @Schema(description = "Whether bodyweight exercise", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean bodyweight,

        @Schema(description = "Completed workout points ordered oldest to newest", requiredMode = Schema.RequiredMode.REQUIRED)
        List<ExerciseProgressPoint> points,

        @Schema(description = "Planned prescription for today if scheduled and not yet completed today, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        ExercisePlannedPoint plannedToday
) {}
