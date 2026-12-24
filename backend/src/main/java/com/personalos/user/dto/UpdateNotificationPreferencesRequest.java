package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "UpdateNotificationPreferencesRequest", description = "Partial update for notification preferences.")
public record UpdateNotificationPreferencesRequest(
        @Schema(description = "Notify when a focus work session finishes", nullable = true)
        Boolean focusSessionEnds,

        @Schema(description = "Notify when a focus break finishes", nullable = true)
        Boolean breakEnds,

        @Schema(description = "Remind at planned meditation times", nullable = true)
        Boolean meditationTime,

        @Schema(description = "Remind two days before a planned recurring bill is due", nullable = true)
        Boolean paymentDue,

        @Schema(description = "Remind when the weekly review is ready", nullable = true)
        Boolean weeklyReviewReady
) {}
