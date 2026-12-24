package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "CategoryBudgetStatusResponse", description = "Spending vs effective monthly budget for a category.")
public record CategoryBudgetStatusResponse(
        @Schema(description = "Category identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID categoryId,

        @Schema(description = "Category name", example = "Groceries", requiredMode = Schema.RequiredMode.REQUIRED)
        String categoryName,

        @Schema(description = "Effective monthly budget limit (0 if unbudgeted)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money limit,

        @Schema(description = "Confirmed spending in this category during the month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money spent,

        @Schema(description = "Remaining budget (negative if over limit)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money remaining
) {}
