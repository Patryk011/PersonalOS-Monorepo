package com.personalos.review.dto;

import com.personalos.common.model.Money;
import com.personalos.finance.dto.FinanceMonthTotal;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "MonthlyReviewResponse", description = "Cross-module monthly summary across Focus, Meditation, Fitness, and Finance.")
public record MonthlyReviewResponse(
        @Schema(description = "Reviewed month (YYYY-MM)", example = "2026-12", requiredMode = Schema.RequiredMode.REQUIRED)
        String month,

        @Schema(description = "Total focused seconds in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalFocusSeconds,

        @Schema(description = "Total completed meditation sessions in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalMeditationSessions,

        @Schema(description = "Completed morning meditation sessions in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int morningMeditationSessions,

        @Schema(description = "Completed evening meditation sessions in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int eveningMeditationSessions,

        @Schema(description = "Total meditated seconds in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int totalMeditationSeconds,

        @Schema(description = "Completed workouts in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsCompleted,

        @Schema(description = "Estimated planned workouts across the month based on weekly plan", requiredMode = Schema.RequiredMode.REQUIRED)
        int workoutsPlanned,

        @Schema(description = "Confirmed income in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedIncome,

        @Schema(description = "Confirmed expenses in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedExpenses,

        @Schema(description = "Confirmed savings contributions in the month", requiredMode = Schema.RequiredMode.REQUIRED)
        Money confirmedSavings,

        @Schema(description = "Per-week Focus, Meditation, and Fitness breakdown for the month", requiredMode = Schema.RequiredMode.REQUIRED)
        List<MonthlyReviewWeekStat> weeks,

        @Schema(description = "Confirmed financial totals for the last 4 months ending at this month", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FinanceMonthTotal> recentMonthsFinance
) {}
