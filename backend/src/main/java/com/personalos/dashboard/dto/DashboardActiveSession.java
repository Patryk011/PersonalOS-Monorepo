package com.personalos.dashboard.dto;

import com.personalos.common.model.ActiveSessionKind;
import com.personalos.common.model.ActiveSessionStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(name = "DashboardActiveSession", description = "Currently running or paused timer session shown in the header and Dashboard Now panel.")
public record DashboardActiveSession(
        @Schema(description = "Session identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Kind of timer session", requiredMode = Schema.RequiredMode.REQUIRED)
        ActiveSessionKind kind,

        @Schema(description = "Current timer state", requiredMode = Schema.RequiredMode.REQUIRED)
        ActiveSessionStatus status,

        @Schema(description = "Linked task identifier, if any", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID taskId,

        @Schema(description = "Linked task title, if any", example = "Finish client proposal", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String taskTitle,

        @Schema(description = "1-based index of today's focus session (e.g. 4)", example = "4", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer sessionNumber,

        @Schema(description = "Total focus sessions planned for today (e.g. 6)", example = "6", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer plannedSessionsToday,

        @Schema(description = "UTC timestamp when the session started", example = "2027-01-13T10:00:00Z", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant startedAt,

        @Schema(description = "UTC timestamp when the session was paused, or null if running", example = "2027-01-13T10:18:00Z", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant pausedAt,

        @Schema(description = "Total accumulated paused seconds prior to any current pause", example = "0", requiredMode = Schema.RequiredMode.REQUIRED)
        int pausedSeconds,

        @Schema(description = "Planned duration in seconds", example = "3000", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Current server time in UTC for client clock-skew adjustment", example = "2027-01-13T10:18:00Z", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime
) {}
