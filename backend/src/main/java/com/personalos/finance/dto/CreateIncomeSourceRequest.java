package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(name = "CreateIncomeSourceRequest", description = "Create a recurring monthly income source.")
public record CreateIncomeSourceRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Income source name", example = "Salary", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @NotNull(message = "Expected amount is required")
        @Min(value = 1, message = "Amount must be above 0")
        @Schema(description = "Expected monthly amount in minor units", example = "850000", requiredMode = Schema.RequiredMode.REQUIRED)
        Long expectedAmountMinor,

        @NotNull(message = "Day of month is required")
        @Min(1) @Max(31)
        @Schema(description = "Expected payday of month (1..31; clamped to month length)", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer dayOfMonth,

        @Size(max = 255)
        @Schema(description = "Optional note", nullable = true)
        String note
) {}
