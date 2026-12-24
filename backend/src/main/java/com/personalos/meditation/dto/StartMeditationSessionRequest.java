package com.personalos.meditation.dto;

import com.personalos.meditation.model.MeditationTimeOfDay;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema(name = "StartMeditationSessionRequest", description = "Start a morning or evening meditation timer session.")
public record StartMeditationSessionRequest(
        @Schema(description = "Client-generated UUID for idempotent start", format = "uuid", nullable = true)
        UUID clientId,

        @NotNull(message = "Time of day is required")
        @Schema(description = "Morning or evening slot", requiredMode = Schema.RequiredMode.REQUIRED)
        MeditationTimeOfDay timeOfDay,

        @Min(value = 60, message = "Planned duration must be at least 1 minute")
        @Max(value = 14400, message = "Planned duration must be at most 4 hours")
        @Schema(description = "Planned duration in seconds; defaults to user settings", example = "1200", nullable = true)
        Integer plannedSeconds,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", nullable = true)
        UUID planItemId
) {}
