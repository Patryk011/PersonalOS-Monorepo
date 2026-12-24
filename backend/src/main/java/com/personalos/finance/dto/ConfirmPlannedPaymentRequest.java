package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "ConfirmPlannedPaymentRequest", description = "Confirm a planned recurring bill or expected income with actual amount and date.")
public record ConfirmPlannedPaymentRequest(
        @Schema(description = "Client-generated UUID for idempotent confirmation", format = "uuid", nullable = true)
        UUID clientId,

        @Min(value = 1, message = "Actual amount must be above 0")
        @Schema(description = "Actual amount in minor units (defaults to planned amount)", example = "19640", nullable = true)
        Long actualAmountMinor,

        @Schema(description = "Actual paid/received date (defaults to today)", example = "2027-01-13", nullable = true)
        LocalDate paidDate
) {}
