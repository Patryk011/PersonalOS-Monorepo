package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "FocusDeloadWeekResponse", description = "Upcoming proposed or scheduled focus deload week (~60% of regular target).")
public record FocusDeloadWeekResponse(
        @Schema(description = "Start date of the deload week (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart,

        @Schema(description = "Total weekly focus target seconds for the deload week", requiredMode = Schema.RequiredMode.REQUIRED)
        int targetSeconds,

        @Schema(description = "True when explicitly scheduled via PUT /deload-week; false when only proposed", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean scheduled
) {}
