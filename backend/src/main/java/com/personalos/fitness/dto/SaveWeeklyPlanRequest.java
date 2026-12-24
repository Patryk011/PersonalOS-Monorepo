package com.personalos.fitness.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(name = "SaveWeeklyPlanRequest", description = "Replace the user's weekly training plan across weekdays.")
public record SaveWeeklyPlanRequest(
        @NotNull
        @Size(max = 7)
        @Schema(description = "Configured weekday slots", requiredMode = Schema.RequiredMode.REQUIRED)
        List<@Valid WeeklyPlanDayDto> days
) {}
