package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusHourStatResponse", description = "Aggregated focused work seconds for a single hour of the day (0..23) in the user's timezone.")
public record FocusHourStatResponse(
        @Schema(description = "Hour of day in user's timezone (0..23)", example = "9", minimum = "0", maximum = "23", requiredMode = Schema.RequiredMode.REQUIRED)
        int hour,

        @Schema(description = "Total focused work seconds attributed to this hour", example = "5400", requiredMode = Schema.RequiredMode.REQUIRED)
        int actualSeconds
) {}
