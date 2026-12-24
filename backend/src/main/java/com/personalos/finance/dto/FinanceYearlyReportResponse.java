package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;

@Schema(name = "FinanceYearlyReportResponse", description = "12-month income, expense, and savings breakdown for a calendar year.")
public record FinanceYearlyReportResponse(
        @Schema(description = "Calendar year", example = "2026", requiredMode = Schema.RequiredMode.REQUIRED)
        int year,

        @Schema(description = "Total confirmed income across the year", requiredMode = Schema.RequiredMode.REQUIRED)
        Money totalIncome,

        @Schema(description = "Total confirmed expenses across the year", requiredMode = Schema.RequiredMode.REQUIRED)
        Money totalExpenses,

        @Schema(description = "Total confirmed savings contributions across the year", requiredMode = Schema.RequiredMode.REQUIRED)
        Money totalSavings,

        @Schema(description = "Annual savings rate percentage", example = "11.9", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal savingsRatePercent,

        @Schema(description = "All 12 months from January to December", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FinanceMonthTotal> months
) {}
