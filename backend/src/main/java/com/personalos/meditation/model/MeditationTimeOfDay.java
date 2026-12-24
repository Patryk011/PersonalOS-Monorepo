package com.personalos.meditation.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MeditationTimeOfDay", description = "Whether a meditation session is the morning or evening slot", enumAsRef = true)
public enum MeditationTimeOfDay {
    MORNING,
    EVENING
}
