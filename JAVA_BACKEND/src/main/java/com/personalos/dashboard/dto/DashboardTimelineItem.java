package com.personalos.dashboard.dto;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "DashboardTimelineItem", description = "Single chronological block on Today's timeline.")
public record DashboardTimelineItem(
        @Schema(description = "Plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Display title", example = "Focus session 4", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Item category", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemType type,

        @Schema(description = "Execution status", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemStatus status,

        @Schema(description = "Planned local start time in HH:mm format", example = "11:00", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @Schema(description = "Planned local end time in HH:mm format", example = "11:50", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String endTime,

        @Schema(description = "Planned duration in seconds", example = "3000", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Actual recorded duration in seconds, or null if not started", example = "1080", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer actualSeconds,

        @Schema(description = "Optional secondary detail line (e.g. linked task title)", example = "Finish client proposal", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String detail
) {}
