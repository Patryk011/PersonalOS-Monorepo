package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(name = "UpdateRecurringExpenseRequest", description = "Edit a recurring monthly bill. Changes to amount, title, category, or due day propagate to PLANNED payments from the current month onward; CONFIRMED and SKIPPED payments remain unchanged.")
public record UpdateRecurringExpenseRequest(
        @Size(min = 1, max = 120)
        @Schema(description = "Updated bill name", example = "Electricity", nullable = true)
        String name,

        @Schema(description = "Updated category identifier", format = "uuid", nullable = true)
        UUID categoryId,

        @Schema(description = "If true, clears category", nullable = true)
        Boolean clearCategory,

        @Min(value = 1, message = "Amount must be above 0")
        @Schema(description = "Updated expected monthly amount in minor units", example = "23500", nullable = true)
        Long expectedAmountMinor,

        @Min(1) @Max(31)
        @Schema(description = "Updated due day of month (1..31; clamped to month length)", example = "18", nullable = true)
        Integer dayOfMonth,

        @Schema(description = "Whether this recurring expense is active for future months", nullable = true)
        Boolean active
) {}
