package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "FocusTargetResponse", description = "Effective per-weekday focus targets.")
public record FocusTargetResponse(
        @Schema(description = "Target record identifier, or null if not yet configured", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID id,

        @Schema(description = "Effective start date (YYYY-MM-DD), or null if not yet configured", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        LocalDate effectiveFrom,

        @Schema(description = "Whether the user has configured explicit focus targets", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean configured,

        @Schema(description = "Monday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int mondaySeconds,

        @Schema(description = "Tuesday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int tuesdaySeconds,

        @Schema(description = "Wednesday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int wednesdaySeconds,

        @Schema(description = "Thursday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int thursdaySeconds,

        @Schema(description = "Friday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int fridaySeconds,

        @Schema(description = "Saturday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int saturdaySeconds,

        @Schema(description = "Sunday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int sundaySeconds,

        @Schema(description = "Sum of all seven days in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int weeklyTotalSeconds,

        @Schema(description = "Optional long-term peak day direction in seconds, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer peakDaySeconds,

        @Schema(description = "Whether the queried date falls within a scheduled focus deload week", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean deloadWeek
) {

    public static FocusTargetResponse empty() {
        return new FocusTargetResponse(null, null, false, 0, 0, 0, 0, 0, 0, 0, 0, null, false);
    }
}
