package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ActiveSessionKind", description = "Type of currently running or paused timer session", enumAsRef = true)
public enum ActiveSessionKind {
    FOCUS_WORK,
    FOCUS_BREAK,
    MEDITATION
}
