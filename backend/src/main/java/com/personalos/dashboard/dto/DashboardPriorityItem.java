package com.personalos.dashboard.dto;

import com.personalos.common.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "DashboardPriorityItem", description = "One of the user's top three daily priorities.")
public record DashboardPriorityItem(
        @Schema(description = "Task identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Priority title", example = "Finish client proposal", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Current status", requiredMode = Schema.RequiredMode.REQUIRED)
        TaskStatus status
) {}
