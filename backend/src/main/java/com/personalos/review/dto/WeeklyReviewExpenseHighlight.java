package com.personalos.review.dto;

import com.personalos.common.model.Money;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WeeklyReviewExpenseHighlight", description = "Largest confirmed expense recorded during the reviewed week.")
public record WeeklyReviewExpenseHighlight(
        @Schema(description = "Transaction title", example = "Rent", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Confirmed expense amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money amount
) {}
