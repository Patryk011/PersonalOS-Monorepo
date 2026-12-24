package com.personalos.dashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "DashboardFocusSummary", description = "Planned vs actual focus progress for the selected day.")
public record DashboardFocusSummary(
        @Schema(description = "Planned focus time in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Actual recorded focus time in seconds (including partial and running sessions)", example = "10080", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Number of completed focus sessions", example = "3", requiredMode = Schema.RequiredMode.REQUIRED)
        int completedSessions,

        @Schema(description = "Number of planned focus sessions for the day", example = "6", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSessions
) {

    public static DashboardFocusSummary empty() {
        return new DashboardFocusSummary(0, 0, 0, 0);
    }
}
