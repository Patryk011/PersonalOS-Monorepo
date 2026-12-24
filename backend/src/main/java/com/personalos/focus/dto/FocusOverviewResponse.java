package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Schema(name = "FocusOverviewResponse", description = "Focus Dashboard summary including today's progress, current week breakdown, active session, and recent sessions.")
public record FocusOverviewResponse(
        @Schema(description = "Requested local date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Current server UTC time", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime,

        @Schema(description = "Currently active focus session, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        FocusSessionResponse activeSession,

        @Schema(description = "Planned focus seconds for today", requiredMode = Schema.RequiredMode.REQUIRED)
        int todayPlannedSeconds,

        @Schema(description = "Actual focus seconds for today", requiredMode = Schema.RequiredMode.REQUIRED)
        int todayActualSeconds,

        @Schema(description = "Remaining planned focus seconds for today (floored at 0)", requiredMode = Schema.RequiredMode.REQUIRED)
        int todayRemainingSeconds,

        @Schema(description = "Completed work sessions today", requiredMode = Schema.RequiredMode.REQUIRED)
        int todayCompletedSessions,

        @Schema(description = "Planned work sessions today", requiredMode = Schema.RequiredMode.REQUIRED)
        int todayPlannedSessions,

        @Schema(description = "Week start date inclusive (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekFrom,

        @Schema(description = "Week end date inclusive (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekTo,

        @Schema(description = "Total planned focus seconds for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekPlannedSeconds,

        @Schema(description = "Total actual focus seconds for the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekActualSeconds,

        @Schema(description = "Completed work sessions in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekCompletedSessions,

        @Schema(description = "Total non-cancelled work sessions in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekTotalSessions,

        @Schema(description = "Per-day focus stats for the 7 days of the week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FocusDayStatResponse> weekDays,

        @Schema(description = "Recent work sessions for quick display", requiredMode = Schema.RequiredMode.REQUIRED)
        List<FocusSessionResponse> recentSessions
) {}
