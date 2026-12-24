package com.personalos.planner.dto;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "UpdatePlanItemRequest", description = "Partial update for a timeline block (move, resize, edit, complete, or skip).")
public record UpdatePlanItemRequest(
        @Size(min = 1, max = 200, message = "Title must be between 1 and 200 characters")
        @Schema(description = "Updated title", nullable = true)
        String title,

        @Schema(description = "Updated block category")
        PlanItemType type,

        @Schema(description = "Move block to another date (YYYY-MM-DD)", example = "2027-01-14", nullable = true)
        LocalDate date,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Move block to a new local start time (HH:mm)", example = "15:30", nullable = true)
        String startTime,

        @Min(value = 300, message = "Duration must be at least 5 minutes")
        @Max(value = 86400, message = "Duration must be at most 24 hours")
        @Schema(description = "Updated planned duration in seconds", example = "2700", nullable = true)
        Integer durationSeconds,

        @Schema(description = "Updated execution status (e.g. DONE or SKIPPED)")
        PlanItemStatus status,

        @Min(value = 0, message = "Actual duration cannot be negative")
        @Max(value = 86400, message = "Actual duration must be at most 24 hours")
        @Schema(description = "Actual recorded duration in seconds", example = "1800", nullable = true)
        Integer actualSeconds,

        @Schema(description = "Linked task identifier", format = "uuid", nullable = true)
        UUID taskId,

        @Size(max = 255, message = "Detail must be at most 255 characters")
        @Schema(description = "Optional secondary label", nullable = true)
        String detail
) {}
