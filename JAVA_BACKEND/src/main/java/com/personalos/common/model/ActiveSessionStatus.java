package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ActiveSessionStatus", description = "Running state of an active timer session", enumAsRef = true)
public enum ActiveSessionStatus {
    RUNNING,
    PAUSED
}
