package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(name = "UpdateFocusSessionRequest", description = "Edit a focus session's linked task, linked plan item, start time, actual duration, or note.")
public record UpdateFocusSessionRequest(
        @Schema(description = "Updated linked task identifier", format = "uuid", nullable = true)
        UUID taskId,

        @Schema(description = "If true, unlinks any task from this session", nullable = true)
        Boolean clearTask,

        @Schema(description = "Updated linked plan item identifier (allowed also while session is active)", format = "uuid", nullable = true)
        UUID planItemId,

        @Schema(description = "If true, unlinks any plan item from this session (allowed also while session is active)", nullable = true)
        Boolean clearPlanItem,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Updated local start time (HH:mm)", example = "13:00", nullable = true)
        String startTime,

        @Min(value = 60, message = "Actual duration must be at least 1 minute")
        @Max(value = 86400, message = "Actual duration must be at most 24 hours")
        @Schema(description = "Updated actual duration in seconds", example = "1800", nullable = true)
        Integer actualSeconds,

        @Size(max = 1000, message = "Note must be at most 1000 characters")
        @Schema(description = "Updated note (empty string clears)", nullable = true)
        String note
) {}
