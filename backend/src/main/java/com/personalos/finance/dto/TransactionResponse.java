package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import com.personalos.finance.model.TransactionType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "TransactionResponse", description = "A confirmed expense or income transaction.")
public record TransactionResponse(
        @Schema(description = "Transaction identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "EXPENSE or INCOME", requiredMode = Schema.RequiredMode.REQUIRED)
        TransactionType type,

        @Schema(description = "Transaction title", example = "Bakery and fruit", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Category identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID categoryId,

        @Schema(description = "Category name, or null", example = "Groceries", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String categoryName,

        @Schema(description = "Amount in minor units", requiredMode = Schema.RequiredMode.REQUIRED)
        Money amount,

        @Schema(description = "Transaction date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Whether this transaction came from confirming a recurring bill/income", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean recurring,

        @Schema(description = "Optional note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note
) {}
