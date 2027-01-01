package com.personalos.habit.dto;

import com.personalos.habit.model.HabitDayEntryStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(name = "SetHabitDayRequest", description = "Mark one scheduled day of a habit as DONE or SKIPPED")
public record SetHabitDayRequest(
        @NotNull(message = "Status is required")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        HabitDayEntryStatus status
) {}
