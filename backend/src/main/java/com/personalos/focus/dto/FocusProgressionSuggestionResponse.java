package com.personalos.focus.dto;

import com.personalos.focus.model.FocusProgressionSuggestionKind;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "FocusProgressionSuggestionResponse", description = "Proposed per-weekday focus target adjustment for the current week.")
public record FocusProgressionSuggestionResponse(
        @Schema(description = "Suggestion identifier used to accept or dismiss", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Kind of suggestion (INCREASE, DECREASE, START)", requiredMode = Schema.RequiredMode.REQUIRED)
        FocusProgressionSuggestionKind kind,

        @Schema(description = "Week start date (YYYY-MM-DD) from which accepted targets take effect", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart,

        @Schema(description = "Proposed Monday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int mondaySeconds,

        @Schema(description = "Proposed Tuesday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int tuesdaySeconds,

        @Schema(description = "Proposed Wednesday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int wednesdaySeconds,

        @Schema(description = "Proposed Thursday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int thursdaySeconds,

        @Schema(description = "Proposed Friday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int fridaySeconds,

        @Schema(description = "Proposed Saturday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int saturdaySeconds,

        @Schema(description = "Proposed Sunday focus target in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int sundaySeconds,

        @Schema(description = "Sum of proposed weekday targets in seconds", requiredMode = Schema.RequiredMode.REQUIRED)
        int weeklyTotalSeconds
) {}
