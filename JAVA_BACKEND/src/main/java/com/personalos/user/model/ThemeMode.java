package com.personalos.user.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ThemeMode", description = "UI theme preference", enumAsRef = true)
public enum ThemeMode {
    LIGHT,
    DARK,
    SYSTEM
}
