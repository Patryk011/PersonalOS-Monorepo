package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FinanceMonthTotal", description = "Confirmed income, expenses, savings, and balance for one calendar month.")
public record FinanceMonthTotal(
        @Schema(description = "Month (YYYY-MM)", example = "2026-12", requiredMode = Schema.RequiredMode.REQUIRED)
        String month,

        @Schema(description = "Confirmed income", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedIncome,

        @Schema(description = "Confirmed expenses", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedExpenses,

        @Schema(description = "Confirmed savings contributions", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedSavings,

        @Schema(description = "Monthly balance (income - expenses - savings)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money balance
) {}
