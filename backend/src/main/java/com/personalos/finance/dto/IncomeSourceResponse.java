package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "IncomeSourceResponse", description = "A recurring monthly income source.")
public record IncomeSourceResponse(
        @Schema(description = "Income source identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Income source name", example = "Salary", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Expected monthly amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money expectedAmount,

        @Schema(description = "Expected day of month (1..31)", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
        int dayOfMonth,

        @Schema(description = "Whether active for future months", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean active,

        @Schema(description = "Optional note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note
) {}
