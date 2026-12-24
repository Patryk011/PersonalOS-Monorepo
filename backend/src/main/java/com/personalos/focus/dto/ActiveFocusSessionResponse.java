package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

@Schema(name = "ActiveFocusSessionResponse", description = "Currently running or paused focus session, if any, along with server time.")
public record ActiveFocusSessionResponse(
        @Schema(description = "Active focus session, or null when idle", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        FocusSessionResponse activeSession,

        @Schema(description = "Current server time in UTC", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant serverTime
) {}
