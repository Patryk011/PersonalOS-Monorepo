package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "UpdateWorkoutRequest", description = "Edit metadata of an existing workout.")
public record UpdateWorkoutRequest(
        @Size(min = 1, max = 160)
        @Schema(description = "Updated workout title", example = "Upper body A", nullable = true)
        String title,

        @Schema(description = "Updated local date (YYYY-MM-DD)", example = "2027-01-14", nullable = true)
        LocalDate date,

        @Min(0) @Max(86400)
        @Schema(description = "Updated duration in seconds", example = "3600", nullable = true)
        Integer durationSeconds,

        @Min(0) @Max(1000000)
        @Schema(description = "Updated distance in meters", example = "5200", nullable = true)
        Integer distanceMeters,

        @Schema(description = "If true, clears distanceMeters", nullable = true)
        Boolean clearDistance,

        @Size(max = 2000)
        @Schema(description = "Updated workout note (empty string clears note)", nullable = true)
        String note
) {}
