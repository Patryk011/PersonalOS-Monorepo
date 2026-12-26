package com.personalos.focus.dto;

import com.personalos.focus.model.FocusSessionKind;
import com.personalos.focus.model.FocusSessionStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "FocusSessionResponse", description = "A live or historical focus timer session.")
public record FocusSessionResponse(
        @Schema(description = "Session identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Session kind (WORK or BREAK)", requiredMode = Schema.RequiredMode.REQUIRED)
        FocusSessionKind kind,

        @Schema(description = "Session lifecycle status", requiredMode = Schema.RequiredMode.REQUIRED)
        FocusSessionStatus status,

        @Schema(description = "Local date when the session started (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate sessionDate,

        @Schema(description = "UTC timestamp when the session started", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant startedAt,

        @Schema(description = "UTC timestamp when the session was paused, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant pausedAt,

        @Schema(description = "UTC timestamp when the session ended, or null if still active", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant endedAt,

        @Schema(description = "Accumulated paused seconds prior to any current pause", requiredMode = Schema.RequiredMode.REQUIRED)
        int pausedSeconds,

        @Schema(description = "Planned duration in seconds", example = "3000", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Actual focused seconds (live computed while active)", example = "1800", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Linked task identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID taskId,

        @Schema(description = "Linked task title, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String taskTitle,

        @Schema(description = "Linked plan item identifier, or null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID planItemId,

        @Schema(description = "Linked plan item title, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String planItemTitle,

        @Schema(description = "Optional session note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note,

        @Schema(description = "Current server UTC timestamp for client clock-skew adjustment", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime
) {}
