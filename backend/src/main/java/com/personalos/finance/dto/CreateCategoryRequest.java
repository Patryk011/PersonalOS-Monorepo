package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(name = "CreateCategoryRequest", description = "Create an expense category, optionally with an initial monthly budget limit.")
public record CreateCategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(min = 1, max = 80)
        @Schema(description = "Category name", example = "Groceries", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Min(value = 0, message = "Budget limit cannot be negative")
        @Schema(description = "Optional monthly budget limit in minor units", example = "120000", nullable = true)
        Long monthlyLimitMinor,

        @Pattern(regexp = "^\\d{4}-\\d{2}$", message = "Effective month must be YYYY-MM")
        @Schema(description = "Month from which the budget applies (YYYY-MM); defaults to current month", example = "2027-01", nullable = true)
        String effectiveFromMonth
) {}
