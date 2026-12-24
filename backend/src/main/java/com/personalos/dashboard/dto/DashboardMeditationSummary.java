package com.personalos.dashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "DashboardMeditationSummary", description = "Morning and evening meditation progress for the selected day.")
public record DashboardMeditationSummary(
        @Schema(description = "Total planned meditation time in seconds", example = "2400", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Total actual meditation time in seconds", example = "1200", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Morning meditation status", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardMeditationSlot morning,

        @Schema(description = "Evening meditation status", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardMeditationSlot evening
) {

    public static DashboardMeditationSummary empty() {
        return new DashboardMeditationSummary(
                0,
                0,
                DashboardMeditationSlot.unscheduled(),
                DashboardMeditationSlot.unscheduled()
        );
    }
}
