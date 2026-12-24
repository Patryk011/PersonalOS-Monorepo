package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@Schema(name = "FinishWorkoutRequest", description = "Finish an in-progress workout.")
public record FinishWorkoutRequest(
        @Min(0) @Max(86400)
        @Schema(description = "Optional explicit duration in seconds", nullable = true)
        Integer durationSeconds,

        @Min(0) @Max(1000000)
        @Schema(description = "Optional distance in meters", nullable = true)
        Integer distanceMeters,

        @Size(max = 2000)
        @Schema(description = "Optional workout reflection note", nullable = true)
        String note
) {}
