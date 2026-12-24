package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;

@Schema(name = "FinanceMonthlySummaryResponse", description = "Monthly Finance dashboard summary: balance, savings rate, category budgets, awaiting confirmations, and comparison with the previous month.")
public record FinanceMonthlySummaryResponse(
        @Schema(description = "Month (YYYY-MM)", example = "2027-01", requiredMode = Schema.RequiredMode.REQUIRED)
        String month,

        @Schema(description = "Confirmed income in this month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedIncome,

        @Schema(description = "Total planned income in this month (non-skipped planned payments + irregular confirmed income)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money plannedIncome,

        @Schema(description = "Confirmed expenses in this month (regular + confirmed recurring)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedExpenses,

        @Schema(description = "Total planned expenses in this month (non-skipped recurring bills + category budgets)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money plannedExpenses,

        @Schema(description = "Confirmed recurring bills total", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedRecurringExpenses,

        @Schema(description = "Unconfirmed recurring bills awaiting confirmation", requiredMode = Schema.RequiredMode.REQUIRED)
        Money awaitingRecurringExpenses,

        @Schema(description = "Confirmed savings contributions in this month (separate from expenses)", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedSavings,

        @Schema(description = "Monthly balance = confirmedIncome - confirmedExpenses - confirmedSavings", requiredMode = Schema.RequiredMode.REQUIRED)
        Money balance,

        @Schema(description = "Savings rate percentage = confirmedSavings / confirmedIncome * 100 (0.0 if no income)", example = "11.8", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal savingsRatePercent,

        @Schema(description = "Previous month identifier (YYYY-MM)", example = "2026-12", requiredMode = Schema.RequiredMode.REQUIRED)
        String previousMonth,

        @Schema(description = "Confirmed expenses in previous month up to the same day of month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money previousMonthExpensesToSameDay,

        @Schema(description = "Total confirmed expenses across the whole previous month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money previousMonthTotalExpenses,

        @Schema(description = "Savings rate percentage in the previous month", example = "16.1", requiredMode = Schema.RequiredMode.REQUIRED)
        BigDecimal previousMonthSavingsRatePercent,

        @Schema(description = "Per-category spending vs effective monthly budgets", requiredMode = Schema.RequiredMode.REQUIRED)
        List<CategoryBudgetStatusResponse> categories,

        @Schema(description = "Monthly planned bills (recurring expenses)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlannedPaymentResponse> recurringBills,

        @Schema(description = "Monthly planned income entries", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlannedPaymentResponse> plannedIncomeItems,

        @Schema(description = "Savings goals with progress", requiredMode = Schema.RequiredMode.REQUIRED)
        List<SavingsGoalResponse> savingsGoals
) {}
