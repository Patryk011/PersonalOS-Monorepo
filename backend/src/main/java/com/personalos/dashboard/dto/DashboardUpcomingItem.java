package com.personalos.dashboard.dto;

import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "DashboardUpcomingItem", description = "Next planned item shown in the Dashboard Next panel.")
public record DashboardUpcomingItem(
        @Schema(description = "Plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Display title", example = "Lunch break", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Item category", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemType type,

        @Schema(description = "Planned local start time in HH:mm format", example = "12:00", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @Schema(description = "Planned duration in seconds", example = "3600", requiredMode = Schema.RequiredMode.REQUIRED)
        int durationSeconds
) {}
