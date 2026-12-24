package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "CreateSavingsGoalRequest", description = "Create a savings goal.")
public record CreateSavingsGoalRequest(
        @NotBlank(message = "Goal name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Goal name", example = "Emergency fund", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @NotNull(message = "Target amount is required")
        @Min(value = 1, message = "Target amount must be above 0")
        @Schema(description = "Target amount in minor units", example = "2000000", requiredMode = Schema.RequiredMode.REQUIRED)
        Long targetAmountMinor,

        @Min(value = 0, message = "Monthly plan cannot be negative")
        @Schema(description = "Planned monthly contribution in minor units", example = "100000", nullable = true)
        Long monthlyPlanMinor,

        @Schema(description = "Optional target completion date", nullable = true)
        LocalDate targetDate
) {}
