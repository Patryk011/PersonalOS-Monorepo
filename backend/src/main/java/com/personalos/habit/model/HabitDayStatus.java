package com.personalos.habit.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "HabitDayStatus", description = "Resolved status of a habit on a given date", enumAsRef = true)
public enum HabitDayStatus {
    DONE,
    SKIPPED,
    MISSED,
    PENDING,
    OFF
}
