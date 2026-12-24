package com.personalos.meditation.dto;

import com.personalos.meditation.model.MeditationSessionStatus;
import com.personalos.meditation.model.MeditationTimeOfDay;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "MeditationSessionResponse", description = "A live, completed, or skipped meditation session.")
public record MeditationSessionResponse(
        @Schema(description = "Session identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Morning or evening slot", requiredMode = Schema.RequiredMode.REQUIRED)
        MeditationTimeOfDay timeOfDay,

        @Schema(description = "Lifecycle status", requiredMode = Schema.RequiredMode.REQUIRED)
        MeditationSessionStatus status,

        @Schema(description = "Local date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate sessionDate,

        @Schema(description = "UTC start timestamp", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant startedAt,

        @Schema(description = "UTC pause timestamp, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant pausedAt,

        @Schema(description = "UTC end timestamp, or null if active", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Instant endedAt,

        @Schema(description = "Accumulated paused seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int pausedSeconds,

        @Schema(description = "Planned duration in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Actual meditated seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID planItemId,

        @Schema(description = "Optional reflection note", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String note,

        @Schema(description = "Current server UTC time", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime
) {}
