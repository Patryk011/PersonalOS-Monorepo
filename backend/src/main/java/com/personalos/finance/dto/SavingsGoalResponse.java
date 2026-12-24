package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "SavingsGoalResponse", description = "A savings goal with confirmed progress and recent contributions.")
public record SavingsGoalResponse(
        @Schema(description = "Goal identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Goal name", example = "Emergency fund", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Target amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money targetAmount,

        @Schema(description = "Total confirmed saved amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money savedAmount,

        @Schema(description = "Planned monthly contribution", requiredMode = Schema.RequiredMode.REQUIRED)
        Money monthlyPlan,

        @Schema(description = "Optional target date", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        LocalDate targetDate,

        @Schema(description = "Contributions ordered newest first", requiredMode = Schema.RequiredMode.REQUIRED)
        List<SavingsContributionResponse> contributions
) {}
