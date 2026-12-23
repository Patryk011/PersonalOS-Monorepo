package com.personalos.user.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "AppModule", description = "Toggleable Personal OS modules", enumAsRef = true)
public enum AppModule {
    FOCUS,
    MEDITATION,
    FITNESS,
    FINANCE
}
