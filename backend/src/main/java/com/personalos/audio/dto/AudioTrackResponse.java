package com.personalos.audio.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "AudioTrackResponse", description = "Curated focus/meditation audio track with a short-lived presigned playback URL and license attribution.")
public record AudioTrackResponse(
        @Schema(description = "Stable unique track identifier", example = "rain-forest-01", requiredMode = Schema.RequiredMode.REQUIRED)
        String id,

        @Schema(description = "Track title", example = "Gentle Forest Rain", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Track artist or creator name", example = "Nature Sound Archive", requiredMode = Schema.RequiredMode.REQUIRED)
        String artist,

        @Schema(description = "Track duration in seconds", example = "1800", requiredMode = Schema.RequiredMode.REQUIRED)
        int durationSeconds,

        @Schema(description = "Short-lived presigned HTTPS GET URL for direct playback", requiredMode = Schema.RequiredMode.REQUIRED)
        String url,

        @Schema(description = "Human-readable license name", example = "CC BY 4.0", requiredMode = Schema.RequiredMode.REQUIRED)
        String licenseName,

        @Schema(description = "HTTPS URL to the license text", example = "https://creativecommons.org/licenses/by/4.0/", requiredMode = Schema.RequiredMode.REQUIRED)
        String licenseUrl,

        @Schema(description = "HTTPS URL to the original track source", example = "https://example.org/tracks/rain-forest-01", requiredMode = Schema.RequiredMode.REQUIRED)
        String sourceUrl
) {}
