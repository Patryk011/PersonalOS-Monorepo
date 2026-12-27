package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Schema(name = "FocusTargetRequest", description = "Set daily focus targets per weekday starting from an effective date.")
public record FocusTargetRequest(
        @Schema(description = "Date from which these targets apply (defaults to today in user's timezone)", example = "2027-01-13", nullable = true)
        LocalDate effectiveFrom,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Monday focus target in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer mondaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Tuesday focus target in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer tuesdaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Wednesday focus target in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer wednesdaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Thursday focus target in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer thursdaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Friday focus target in seconds", example = "18000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer fridaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Saturday focus target in seconds", example = "12000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer saturdaySeconds,

        @NotNull @Min(0) @Max(57600)
        @Schema(description = "Sunday focus target in seconds", example = "6000", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer sundaySeconds,

        @Min(0) @Max(57600)
        @Schema(description = "Optional long-term peak day direction in seconds (e.g. 36000 for 10h)", example = "36000", nullable = true)
        Integer peakDaySeconds
) {}
