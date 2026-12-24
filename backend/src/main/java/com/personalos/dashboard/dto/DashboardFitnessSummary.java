package com.personalos.dashboard.dto;

import com.personalos.common.model.PlanItemStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "DashboardFitnessSummary", description = "Workout or recovery status for the selected day.")
public record DashboardFitnessSummary(
        @Schema(description = "Planned or completed workout title, or null if nothing planned", example = "Upper body workout", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String workoutTitle,

        @Schema(description = "Planned local start time in HH:mm format, or null if not scheduled", example = "17:30", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String plannedTime,

        @Schema(description = "Execution status if a workout is scheduled or logged, otherwise null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        PlanItemStatus status,

        @Schema(description = "Whether the day is marked as a recovery day", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean recoveryDay,

        @Schema(description = "Whether the day falls within a deload week", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean deloadWeek,

        @Schema(description = "Logged workout identifier, if completed", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID completedWorkoutId
) {

    public static DashboardFitnessSummary empty() {
        return new DashboardFitnessSummary(null, null, null, false, false, null);
    }
}
