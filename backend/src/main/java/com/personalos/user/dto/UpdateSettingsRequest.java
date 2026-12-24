package com.personalos.user.dto;

import com.personalos.user.model.AppModule;
import com.personalos.user.model.ThemeMode;
import com.personalos.user.model.WeekStartDay;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Set;

@Schema(name = "UpdateSettingsRequest", description = "Partial update for the authenticated user's settings.")
public record UpdateSettingsRequest(
        @Size(min = 1, max = 64)
        @Schema(description = "IANA time zone identifier", example = "Europe/Warsaw", nullable = true)
        String timezone,

        @Min(value = 300, message = "Focus session must be at least 5 minutes")
        @Max(value = 10800, message = "Focus session must be at most 3 hours")
        @Schema(description = "Focus work interval in seconds", example = "3000", nullable = true)
        Integer focusWorkSeconds,

        @Min(value = 60, message = "Break must be at least 1 minute")
        @Max(value = 3600, message = "Break must be at most 60 minutes")
        @Schema(description = "Focus break interval in seconds", example = "600", nullable = true)
        Integer focusBreakSeconds,

        @Min(value = 60, message = "Meditation session must be at least 1 minute")
        @Max(value = 7200, message = "Meditation session must be at most 2 hours")
        @Schema(description = "Default meditation session length in seconds", example = "1200", nullable = true)
        Integer meditationDurationSeconds,

        @Schema(description = "First day of the calendar week")
        WeekStartDay weekStartsOn,

        @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter ISO-4217 code")
        @Schema(description = "ISO-4217 currency code", example = "PLN")
        String currency,

        @Schema(description = "UI theme preference")
        ThemeMode theme,

        @Schema(description = "Set of enabled Personal OS modules (Overview is always active)")
        Set<AppModule> enabledModules
) {}
