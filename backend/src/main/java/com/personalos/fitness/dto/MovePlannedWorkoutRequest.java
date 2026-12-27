package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

@Schema(name = "MovePlannedWorkoutRequest", description = "Move a single planned workout from one date to another without changing the recurring weekly plan.")
public record MovePlannedWorkoutRequest(
        @NotNull(message = "fromDate is required")
        @Schema(description = "Original date of the planned workout (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate fromDate,

        @NotNull(message = "toDate is required")
        @Schema(description = "Target date to move the workout to (YYYY-MM-DD)", example = "2027-01-14", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate toDate,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Planned time must be in HH:mm format")
        @Schema(description = "Optional new planned local start time (HH:mm); keeps original plannedTime when omitted", example = "18:00", nullable = true)
        String plannedTime
) {}
