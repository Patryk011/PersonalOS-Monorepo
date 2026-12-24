package com.personalos.dashboard.dto;

import com.personalos.user.model.AppModule;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Schema(name = "DashboardResponse", description = "Single-request payload powering the Life Dashboard screen.")
public record DashboardResponse(
        @Schema(description = "Selected local date (YYYY-MM-DD) resolved in the user's time zone", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Current server timestamp in UTC", example = "2027-01-13T10:18:00Z", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime,

        @Schema(description = "User's active IANA time zone", example = "Europe/Warsaw", requiredMode = Schema.RequiredMode.REQUIRED)
        String timezone,

        @Schema(description = "User's typical day start time (HH:mm)", example = "07:00", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String dayStartTime,

        @Schema(description = "User's typical day end time (HH:mm), displayed as End of day on the timeline", example = "22:30", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String dayEndTime,

        @Schema(description = "Currently enabled Personal OS modules", requiredMode = Schema.RequiredMode.REQUIRED)
        List<AppModule> enabledModules,

        @Schema(description = "True when the account has no planned items, priorities, active session, or module activity for the day", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean emptyState,

        @Schema(description = "Currently running or paused timer session, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        DashboardActiveSession activeSession,

        @Schema(description = "Up to three upcoming planned items after the current time", requiredMode = Schema.RequiredMode.REQUIRED)
        List<DashboardUpcomingItem> upcoming,

        @Schema(description = "Chronological timeline for the selected day", requiredMode = Schema.RequiredMode.REQUIRED)
        List<DashboardTimelineItem> timeline,

        @Schema(description = "Up to three top priorities for the selected day", requiredMode = Schema.RequiredMode.REQUIRED)
        List<DashboardPriorityItem> priorities,

        @Schema(description = "Focus progress for the day, or null when the FOCUS module is disabled", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        DashboardFocusSummary focus,

        @Schema(description = "Meditation progress for the day, or null when the MEDITATION module is disabled", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        DashboardMeditationSummary meditation,

        @Schema(description = "Fitness summary for the day, or null when the FITNESS module is disabled", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        DashboardFitnessSummary fitness,

        @Schema(description = "Nearest unconfirmed upcoming payment, or null if none or when the FINANCE module is disabled", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        DashboardNextPayment nextPayment
) {}
