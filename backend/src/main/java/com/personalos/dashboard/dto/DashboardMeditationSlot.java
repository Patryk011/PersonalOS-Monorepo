package com.personalos.dashboard.dto;

import com.personalos.common.model.PlanItemStatus;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "DashboardMeditationSlot", description = "Status of either the morning or evening meditation slot.")
public record DashboardMeditationSlot(
        @Schema(description = "Execution status for this slot", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemStatus status,

        @Schema(description = "Planned local start time in HH:mm format, or null if not scheduled", example = "21:30", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String plannedTime,

        @Schema(description = "Actual recorded duration in seconds, or null if not completed", example = "1200", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer actualSeconds
) {

    public static DashboardMeditationSlot unscheduled() {
        return new DashboardMeditationSlot(PlanItemStatus.PLANNED, null, null);
    }
}
