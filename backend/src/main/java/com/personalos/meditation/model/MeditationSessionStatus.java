package com.personalos.meditation.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MeditationSessionStatus", description = "Lifecycle status of a meditation session", enumAsRef = true)
public enum MeditationSessionStatus {
    RUNNING,
    PAUSED,
    COMPLETED,
    SKIPPED,
    CANCELLED
}
