package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "FocusDayStatResponse", description = "Planned vs actual focus metrics for one calendar day.")
public record FocusDayStatResponse(
        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Planned focus time in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        int plannedSeconds,

        @Schema(description = "Actual focused time in seconds (completed + ended early + active)", example = "10080", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Number of completed work sessions", example = "3", requiredMode = Schema.RequiredMode.REQUIRED)
        int completedSessions
) {}
