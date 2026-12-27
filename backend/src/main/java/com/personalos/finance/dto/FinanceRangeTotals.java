package com.personalos.finance.dto;

import com.personalos.common.model.Money;

import java.time.LocalDate;
import java.util.List;

public record FinanceRangeTotals(
        LocalDate from,
        LocalDate to,
        Money confirmedIncome,
        Money confirmedExpenses,
        Money confirmedSavings,
        ExpenseHighlight largestExpense,
        List<IncomeItem> incomeItems
) {
    public record ExpenseHighlight(String title, Money amount) {}

    public record IncomeItem(String title, Money amount, LocalDate date) {}
}
