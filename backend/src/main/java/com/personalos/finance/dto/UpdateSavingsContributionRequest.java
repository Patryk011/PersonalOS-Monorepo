package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "UpdateSavingsContributionRequest", description = "Partially update or confirm a savings goal contribution.")
public record UpdateSavingsContributionRequest(
        @Min(value = 1, message = "Amount must be greater than 0")
        @Max(value = 100_000_000_000L)
        @Schema(description = "Updated contribution amount in minor units", example = "50000", nullable = true)
        Long amountMinor,

        @Schema(description = "Updated contribution date (YYYY-MM-DD)", example = "2027-01-15", nullable = true)
        LocalDate date,

        @Schema(description = "Whether the contribution is confirmed (counts toward saved total)", example = "true", nullable = true)
        Boolean confirmed,

        @Size(max = 255)
        @Schema(description = "Optional note", nullable = true)
        String note
) {}
