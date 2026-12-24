package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.UUID;

@Schema(name = "SaveBudgetRequest", description = "Set an effective-dated monthly budget limit for a category.")
public record SaveBudgetRequest(
        @NotNull(message = "Category ID is required")
        @Schema(description = "Category identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID categoryId,

        @NotNull(message = "Budget limit is required")
        @Min(value = 0, message = "Budget limit cannot be negative")
        @Schema(description = "Monthly limit in minor units", example = "120000", requiredMode = Schema.RequiredMode.REQUIRED)
        Long limitMinor,

        @Pattern(regexp = "^\\d{4}-\\d{2}$", message = "Effective month must be YYYY-MM")
        @Schema(description = "Effective start month (YYYY-MM); defaults to current month", example = "2027-01", nullable = true)
        String effectiveFromMonth
) {}
