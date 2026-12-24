package com.personalos.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "WeeklyReviewHistoryItem", description = "Compact summary of a previously saved weekly review.")
public record WeeklyReviewHistoryItem(
        @Schema(description = "Review identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Reviewed week start date", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart,

        @Schema(description = "Reviewed week end date", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekEnd,

        @Schema(description = "Completion timestamp, or null if draft", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant completedAt,

        @Schema(description = "Chosen priorities for the following week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<String> nextWeekPriorities
) {}
