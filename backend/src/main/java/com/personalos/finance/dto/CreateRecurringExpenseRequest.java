package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(name = "CreateRecurringExpenseRequest", description = "Create a recurring monthly bill/expense.")
public record CreateRecurringExpenseRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 1, max = 120)
        @Schema(description = "Bill name", example = "Electricity", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Optional category identifier", format = "uuid", nullable = true)
        UUID categoryId,

        @NotNull(message = "Expected amount is required")
        @Min(value = 1, message = "Amount must be above 0")
        @Schema(description = "Expected monthly amount in minor units", example = "21000", requiredMode = Schema.RequiredMode.REQUIRED)
        Long expectedAmountMinor,

        @NotNull(message = "Due day of month is required")
        @Min(1) @Max(31)
        @Schema(description = "Due day of month (1..31; clamped to last day in shorter months)", example = "15", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer dayOfMonth
) {}
