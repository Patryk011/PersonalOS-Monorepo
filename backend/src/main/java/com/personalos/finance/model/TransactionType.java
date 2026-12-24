package com.personalos.finance.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "TransactionType", description = "Whether a financial item represents income or an expense", enumAsRef = true)
public enum TransactionType {
    INCOME,
    EXPENSE
}
