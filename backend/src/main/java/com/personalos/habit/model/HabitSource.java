package com.personalos.habit.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(
        name = "HabitSource",
        description = "What completes the habit: the user, or a finished entry in another module",
        enumAsRef = true
)
public enum HabitSource {
    MANUAL,
    FOCUS,
    MEDITATION,
    WORKOUT
}
