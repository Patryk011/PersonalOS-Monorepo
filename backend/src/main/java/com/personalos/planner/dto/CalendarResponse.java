package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(name = "CalendarResponse", description = "Week or month calendar view grouped by day.")
public record CalendarResponse(
        @Schema(description = "Start date inclusive (YYYY-MM-DD)", example = "2027-01-11", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate from,

        @Schema(description = "End date inclusive (YYYY-MM-DD)", example = "2027-01-17", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate to,

        @Schema(description = "Every day in [from, to] in chronological order", requiredMode = Schema.RequiredMode.REQUIRED)
        List<CalendarDayResponse> days
) {}
