package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Schema(name = "DeloadWeekRequest", description = "Mark a week as a deload week with reduced target load.")
public record DeloadWeekRequest(
        @NotNull(message = "Week start date is required")
        @Schema(description = "Start date of the deload week (YYYY-MM-DD)", example = "2027-01-25", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStartDate,

        @Min(10) @Max(100)
        @Schema(description = "Target load percentage (defaults to 60)", example = "60", nullable = true)
        Integer loadPercent
) {}
