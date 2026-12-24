package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

@Schema(name = "CategoryTrendRow", description = "Multi-month spending trend for one category.")
public record CategoryTrendRow(
        @Schema(description = "Category identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID categoryId,

        @Schema(description = "Category name", example = "Groceries", requiredMode = Schema.RequiredMode.REQUIRED)
        String categoryName,

        @Schema(description = "Confirmed spending per month aligned with FinanceCategoryTrendsResponse.months", requiredMode = Schema.RequiredMode.REQUIRED)
        List<Money> monthlyTotals
) {}
