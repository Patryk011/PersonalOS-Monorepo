package com.personalos.user.dto;

import com.personalos.user.model.AppModule;
import com.personalos.user.model.ThemeMode;
import com.personalos.user.model.WeekStartDay;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "UserSettingsResponse", description = "Authenticated user's preferences and module settings.")
public record UserSettingsResponse(
        @Schema(description = "IANA time zone identifier", example = "Europe/Warsaw", requiredMode = Schema.RequiredMode.REQUIRED)
        String timezone,

        @Schema(description = "Focus work interval in seconds", example = "3000", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusWorkSeconds,

        @Schema(description = "Focus break interval in seconds", example = "600", requiredMode = Schema.RequiredMode.REQUIRED)
        int focusBreakSeconds,

        @Schema(description = "Default meditation session length in seconds", example = "1200", requiredMode = Schema.RequiredMode.REQUIRED)
        int meditationDurationSeconds,

        @Schema(description = "First day of the calendar week", requiredMode = Schema.RequiredMode.REQUIRED)
        WeekStartDay weekStartsOn,

        @Schema(description = "ISO-4217 currency code", example = "PLN", requiredMode = Schema.RequiredMode.REQUIRED)
        String currency,

        @Schema(description = "UI theme preference", requiredMode = Schema.RequiredMode.REQUIRED)
        ThemeMode theme,

        @Schema(description = "Enabled Personal OS modules in canonical order", requiredMode = Schema.RequiredMode.REQUIRED)
        List<AppModule> enabledModules,

        @Schema(description = "Typical day start time in HH:mm format", example = "07:00", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String dayStartTime,

        @Schema(description = "Typical day end time in HH:mm format (shown as End of day on the Dashboard timeline)", example = "22:30", pattern = "^\\d{2}:\\d{2}$", requiredMode = Schema.RequiredMode.REQUIRED)
        String dayEndTime,

        @Schema(description = "Notification preferences", requiredMode = Schema.RequiredMode.REQUIRED)
        NotificationPreferences notifications
) {}
