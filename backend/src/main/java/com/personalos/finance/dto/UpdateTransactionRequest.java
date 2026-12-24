package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "UpdateTransactionRequest", description = "Edit an existing expense or income transaction.")
public record UpdateTransactionRequest(
        @Size(min = 1, max = 160)
        @Schema(description = "Updated title", nullable = true)
        String title,

        @Schema(description = "Updated category identifier", format = "uuid", nullable = true)
        UUID categoryId,

        @Schema(description = "If true, clears category", nullable = true)
        Boolean clearCategory,

        @Min(value = 1, message = "Enter an amount above 0")
        @Schema(description = "Updated amount in minor units", nullable = true)
        Long amountMinor,

        @Schema(description = "Updated date", nullable = true)
        LocalDate date,

        @Size(max = 1000)
        @Schema(description = "Updated note", nullable = true)
        String note
) {}
