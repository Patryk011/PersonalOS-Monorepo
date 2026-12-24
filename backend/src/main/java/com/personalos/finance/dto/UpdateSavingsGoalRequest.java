package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "UpdateSavingsGoalRequest", description = "Edit a savings goal.")
public record UpdateSavingsGoalRequest(
        @Size(min = 1, max = 120)
        @Schema(description = "Updated goal name", example = "Emergency fund", nullable = true)
        String name,

        @Min(value = 1, message = "Target amount must be above 0")
        @Schema(description = "Updated target amount in minor units", example = "2500000", nullable = true)
        Long targetAmountMinor,

        @Min(value = 0, message = "Monthly plan cannot be negative")
        @Schema(description = "Updated planned monthly contribution in minor units", example = "150000", nullable = true)
        Long monthlyPlanMinor,

        @Schema(description = "Updated target completion date", nullable = true)
        LocalDate targetDate,

        @Schema(description = "If true, clears targetDate", nullable = true)
        Boolean clearTargetDate
) {}
