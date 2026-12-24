package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "CreateSavingsContributionRequest", description = "Add a confirmed or planned contribution to a savings goal (idempotent via clientId).")
public record CreateSavingsContributionRequest(
        @Schema(description = "Client-generated UUID for idempotency", format = "uuid", nullable = true)
        UUID clientId,

        @NotNull(message = "Amount is required")
        @Min(value = 1, message = "Amount must be above 0")
        @Schema(description = "Contribution amount in minor units", example = "100000", requiredMode = Schema.RequiredMode.REQUIRED)
        Long amountMinor,

        @Schema(description = "Contribution date (defaults to today)", example = "2027-01-08", nullable = true)
        LocalDate date,

        @Schema(description = "Whether the contribution is confirmed (defaults to true)", example = "true", nullable = true)
        Boolean confirmed,

        @Size(max = 255)
        @Schema(description = "Optional note", nullable = true)
        String note
) {}
