package com.personalos.planner.dto;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "PlanItemResponse", description = "A scheduled block on a day's timeline.")
public record PlanItemResponse(
        @Schema(description = "Plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Linked task identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID taskId,

        @Schema(description = "Block title", example = "Focus sessions 5–6", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Block category", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemType type,

        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Planned local start time (HH:mm)", example = "13:00", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @Schema(description = "Computed local end time (HH:mm)", example = "14:50", requiredMode = Schema.RequiredMode.REQUIRED)
        String endTime,

        @Schema(description = "Planned duration in seconds", example = "6600", requiredMode = Schema.RequiredMode.REQUIRED)
        int durationSeconds,

        @Schema(description = "Execution status", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemStatus status,

        @Schema(description = "Actual recorded duration in seconds, or null", example = "6000", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer actualSeconds,

        @Schema(description = "Optional secondary detail line", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String detail
) {}
