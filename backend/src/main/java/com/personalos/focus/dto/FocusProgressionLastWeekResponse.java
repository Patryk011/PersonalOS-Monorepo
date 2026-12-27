package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusProgressionLastWeekResponse", description = "Completed work time vs target in the previous week.")
public record FocusProgressionLastWeekResponse(
        @Schema(description = "Total focused work seconds recorded last week", example = "75000", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds,

        @Schema(description = "Total focus target seconds for last week", example = "84000", requiredMode = Schema.RequiredMode.REQUIRED)
        int targetSeconds
) {}
