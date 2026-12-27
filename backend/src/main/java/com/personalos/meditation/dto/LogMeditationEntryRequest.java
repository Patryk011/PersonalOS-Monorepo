package com.personalos.meditation.dto;

import com.personalos.meditation.model.MeditationTimeOfDay;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "LogMeditationEntryRequest", description = "Log a completed past meditation session or mark a slot as skipped.")
public record LogMeditationEntryRequest(
        @Schema(description = "Client-generated UUID for idempotent creation", format = "uuid", nullable = true)
        UUID clientId,

        @NotNull(message = "Date is required")
        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-12", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @NotNull(message = "Time of day is required")
        @Schema(description = "Morning or evening slot", requiredMode = Schema.RequiredMode.REQUIRED)
        MeditationTimeOfDay timeOfDay,

        @Schema(description = "If true, records this slot as skipped rather than completed", example = "false")
        Boolean skipped,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Optional local start time (HH:mm)", example = "07:05", nullable = true)
        String startTime,

        @Min(value = 0)
        @Max(value = 14400)
        @Schema(description = "Actual duration in seconds (ignored when skipped=true)", example = "1200", nullable = true)
        Integer actualSeconds,

        @Size(max = 2000, message = "Note must be at most 2000 characters")
        @Schema(description = "Optional reflection or skip note", nullable = true)
        String note,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", nullable = true)
        UUID planItemId
) {
    public LogMeditationEntryRequest {
        if (skipped == null) {
            skipped = Boolean.FALSE;
        }
    }
}
