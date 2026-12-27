package com.personalos.audio.model;

public record AudioTrackCatalogEntry(
        String id,
        String objectKey,
        String title,
        String artist,
        Integer durationSeconds,
        String licenseName,
        String licenseUrl,
        String sourceUrl
) {}
