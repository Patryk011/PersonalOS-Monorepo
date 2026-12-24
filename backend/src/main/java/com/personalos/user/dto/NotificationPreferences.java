package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "NotificationPreferences", description = "Per-event notification preferences (skipped items never trigger reminders).")
public record NotificationPreferences(
        @Schema(description = "Notify when a focus work session finishes", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean focusSessionEnds,

        @Schema(description = "Notify when a focus break finishes", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean breakEnds,

        @Schema(description = "Remind at planned morning and evening meditation times", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean meditationTime,

        @Schema(description = "Remind two days before a planned recurring bill is due", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean paymentDue,

        @Schema(description = "Remind when the weekly review is ready", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean weeklyReviewReady
) {}
