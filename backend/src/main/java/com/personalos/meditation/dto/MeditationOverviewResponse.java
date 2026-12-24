package com.personalos.meditation.dto;

import com.personalos.dashboard.dto.DashboardMeditationSummary;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Schema(name = "MeditationOverviewResponse", description = "Meditation dashboard summary including today's morning/evening slots, weekly regularity, and totals.")
public record MeditationOverviewResponse(
        @Schema(description = "Requested local date", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Current server UTC time", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime,

        @Schema(description = "Currently active meditation session, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        MeditationSessionResponse activeSession,

        @Schema(description = "Today's morning and evening slot summary", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardMeditationSummary today,

        @Schema(description = "Week start date inclusive", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekFrom,

        @Schema(description = "Week end date inclusive", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekTo,

        @Schema(description = "Completed sessions in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekCompletedSessions,

        @Schema(description = "Total meditated seconds in the week", requiredMode = Schema.RequiredMode.REQUIRED)
        int weekActualSeconds,

        @Schema(description = "Daily morning/evening regularity across the 7 days of the week", requiredMode = Schema.RequiredMode.REQUIRED)
        List<MeditationDayRegularityResponse> weekDays,

        @Schema(description = "All-time completed meditation sessions", requiredMode = Schema.RequiredMode.REQUIRED)
        long allTimeSessions,

        @Schema(description = "All-time meditated seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        long allTimeSeconds
) {}
