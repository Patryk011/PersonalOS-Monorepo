package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "SavingsContributionResponse", description = "A contribution toward a savings goal.")
public record SavingsContributionResponse(
        @Schema(description = "Contribution identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Goal identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID goalId,

        @Schema(description = "Contribution amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money amount,

        @Schema(description = "Contribution date", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Whether confirmed (only confirmed contributions count toward balance and goal progress)", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean confirmed,

        @Schema(description = "Optional note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note
) {}
