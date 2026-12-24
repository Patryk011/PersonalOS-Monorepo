package com.personalos.finance.dto;

import com.personalos.common.model.Money;

import java.time.LocalDate;

public record FinanceRangeTotals(
        LocalDate from,
        LocalDate to,
        Money confirmedIncome,
        Money confirmedExpenses,
        Money confirmedSavings
) {}
