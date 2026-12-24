package com.personalos.focus.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusSessionStatus", description = "Lifecycle state of a focus session", enumAsRef = true)
public enum FocusSessionStatus {
    RUNNING,
    PAUSED,
    COMPLETED,
    ENDED_EARLY,
    CANCELLED
}
