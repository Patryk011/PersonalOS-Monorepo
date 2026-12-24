package com.personalos.focus.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusSessionKind", description = "Whether a focus timer session is a work interval or a break", enumAsRef = true)
public enum FocusSessionKind {
    WORK,
    BREAK
}
