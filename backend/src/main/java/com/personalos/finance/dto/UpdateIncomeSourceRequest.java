package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@Schema(name = "UpdateIncomeSourceRequest", description = "Edit a recurring monthly income source. Changes propagate to PLANNED payments from the current month onward; CONFIRMED and SKIPPED payments remain unchanged.")
public record UpdateIncomeSourceRequest(
        @Size(min = 1, max = 120)
        @Schema(description = "Updated income source name", example = "Salary", nullable = true)
        String name,

        @Min(value = 1, message = "Amount must be above 0")
        @Schema(description = "Updated expected monthly amount in minor units", example = "900000", nullable = true)
        Long expectedAmountMinor,

        @Min(1) @Max(31)
        @Schema(description = "Updated expected payday of month (1..31; clamped to month length)", example = "10", nullable = true)
        Integer dayOfMonth,

        @Schema(description = "Whether this income source is active for future months", nullable = true)
        Boolean active,

        @Size(max = 255)
        @Schema(description = "Updated note (empty string clears note)", nullable = true)
        String note
) {}
