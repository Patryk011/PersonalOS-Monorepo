package com.personalos.dashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(
        name = "MeditationSlotStatus",
        enumAsRef = true,
        description = "Execution status of a morning or evening meditation slot."
)
public enum MeditationSlotStatus {
    NOT_PLANNED,
    PLANNED,
    RUNNING,
    DONE,
    SKIPPED
}
