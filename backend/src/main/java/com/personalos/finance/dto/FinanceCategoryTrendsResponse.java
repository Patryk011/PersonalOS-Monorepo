package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "FinanceCategoryTrendsResponse", description = "Category spending trends across consecutive months.")
public record FinanceCategoryTrendsResponse(
        @Schema(description = "Ordered list of YYYY-MM month labels", requiredMode = Schema.RequiredMode.REQUIRED)
        List<String> months,

        @Schema(description = "Per-category monthly spending rows", requiredMode = Schema.RequiredMode.REQUIRED)
        List<CategoryTrendRow> categories
) {}
