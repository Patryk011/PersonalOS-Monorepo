package com.personalos.habit.dto;

import com.personalos.habit.model.HabitDayStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "HabitDayResponse", description = "Status of a habit on a single calendar date")
public record HabitDayResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        HabitDayStatus status
) {}
