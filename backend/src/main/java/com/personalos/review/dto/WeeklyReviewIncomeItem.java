package com.personalos.review.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "WeeklyReviewIncomeItem", description = "Confirmed income transaction recorded during the reviewed week.")
public record WeeklyReviewIncomeItem(
        @Schema(description = "Income title", example = "Salary", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Confirmed income amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money amount,

        @Schema(description = "Transaction date (YYYY-MM-DD)", example = "2027-01-08", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date
) {}
