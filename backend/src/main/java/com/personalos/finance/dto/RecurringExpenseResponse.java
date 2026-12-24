package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "RecurringExpenseResponse", description = "A recurring monthly bill definition.")
public record RecurringExpenseResponse(
        @Schema(description = "Recurring expense identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Bill name", example = "Electricity", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Optional category identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID categoryId,

        @Schema(description = "Expected monthly amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money expectedAmount,

        @Schema(description = "Due day of month (1..31)", example = "15", requiredMode = Schema.RequiredMode.REQUIRED)
        int dayOfMonth,

        @Schema(description = "Whether active", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean active
) {}
