package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Schema(name = "ScheduleFocusDeloadWeekRequest", description = "Schedule or move a focus deload week.")
public record ScheduleFocusDeloadWeekRequest(
        @NotNull(message = "weekStart is required")
        @Schema(description = "Date inside (or start of) the desired deload week (YYYY-MM-DD)", example = "2027-01-18", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate weekStart
) {}
