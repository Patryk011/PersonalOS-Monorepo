package com.personalos.finance.dto;

import com.personalos.finance.model.TransactionType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "CreateTransactionRequest", description = "Add a confirmed expense or income transaction (idempotent via clientId).")
public record CreateTransactionRequest(
        @Schema(description = "Client-generated UUID to prevent duplicate submissions", format = "uuid", nullable = true)
        UUID clientId,

        @NotNull(message = "Transaction type is required")
        @Schema(description = "EXPENSE or INCOME", requiredMode = Schema.RequiredMode.REQUIRED)
        TransactionType type,

        @NotBlank(message = "Title is required")
        @Size(min = 1, max = 160)
        @Schema(description = "Transaction title", example = "Bakery and fruit", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Optional category identifier", format = "uuid", nullable = true)
        UUID categoryId,

        @NotNull(message = "Amount is required")
        @Min(value = 1, message = "Enter an amount above 0")
        @Schema(description = "Amount in minor currency units", example = "3840", requiredMode = Schema.RequiredMode.REQUIRED)
        Long amountMinor,

        @Schema(description = "Transaction date (defaults to today in user's timezone)", example = "2027-01-13", nullable = true)
        LocalDate date,

        @Size(max = 1000)
        @Schema(description = "Optional note", nullable = true)
        String note
) {}
