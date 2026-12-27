package com.personalos.audio.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.List;

@Schema(name = "AudioLibraryResponse", description = "Curated audio tracks with short-lived presigned URLs.")
public record AudioLibraryResponse(
        @Schema(description = "UTC timestamp when the presigned playback URLs expire", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant expiresAt,

        @Schema(description = "Ordered list of curated audio tracks (empty when R2 audio storage is not configured or catalog is empty)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<AudioTrackResponse> tracks
) {}
