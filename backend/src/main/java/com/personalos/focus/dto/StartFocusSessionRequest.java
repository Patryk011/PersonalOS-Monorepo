package com.personalos.focus.dto;

import com.personalos.focus.model.FocusSessionKind;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.util.UUID;

@Schema(name = "StartFocusSessionRequest", description = "Start a new focus work or break timer session.")
public record StartFocusSessionRequest(
        @Schema(description = "Client-generated UUID for idempotent start", format = "uuid", nullable = true)
        UUID clientId,

        @Schema(description = "Session kind (defaults to WORK)", nullable = true)
        FocusSessionKind kind,

        @Min(value = 60, message = "Planned duration must be at least 1 minute")
        @Max(value = 28800, message = "Planned duration must be at most 8 hours")
        @Schema(description = "Planned duration in seconds; defaults to user settings", example = "3000", nullable = true)
        Integer plannedSeconds,

        @Schema(description = "Optional linked task identifier", format = "uuid", nullable = true)
        UUID taskId,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", nullable = true)
        UUID planItemId
) {}
