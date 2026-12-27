package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "LogManualFocusSessionRequest", description = "Manually log a past focus work session.")
public record LogManualFocusSessionRequest(
        @Schema(description = "Client-generated UUID for idempotent creation", format = "uuid", nullable = true)
        UUID clientId,

        @NotNull(message = "Date is required")
        @Schema(description = "Local date of the session (YYYY-MM-DD)", example = "2027-01-11", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @NotBlank(message = "Start time is required")
        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Local start time (HH:mm)", example = "13:00", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @NotNull(message = "Planned duration is required")
        @Min(value = 60, message = "Planned duration must be at least 1 minute")
        @Max(value = 28800, message = "Planned duration must be at most 8 hours")
        @Schema(description = "Planned duration in seconds", example = "3000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer plannedSeconds,

        @NotNull(message = "Actual duration is required")
        @Min(value = 60, message = "Actual duration must be at least 1 minute")
        @Max(value = 86400, message = "Actual duration must be at most 24 hours")
        @Schema(description = "Actual focused duration in seconds", example = "1800", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer actualSeconds,

        @Schema(description = "Optional linked task identifier", format = "uuid", nullable = true)
        UUID taskId,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", nullable = true)
        UUID planItemId,

        @Size(max = 1000, message = "Note must be at most 1000 characters")
        @Schema(description = "Optional session note", nullable = true)
        String note
) {}
