package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusProgressionResponse", description = "Focus progression overview: last week summary, optional target suggestion, and upcoming deload week.")
public record FocusProgressionResponse(
        @Schema(description = "Actual vs target focus time in the previous week", requiredMode = Schema.RequiredMode.REQUIRED)
        FocusProgressionLastWeekResponse lastWeek,

        @Schema(description = "Pending target progression suggestion for this week, or null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        FocusProgressionSuggestionResponse suggestion,

        @Schema(description = "Upcoming scheduled or proposed deload week, or null when no targets are set", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        FocusDeloadWeekResponse deloadWeek
) {}
