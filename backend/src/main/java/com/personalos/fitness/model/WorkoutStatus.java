package com.personalos.fitness.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WorkoutStatus", description = "Execution state of a logged workout", enumAsRef = true)
public enum WorkoutStatus {
    IN_PROGRESS,
    COMPLETED
}
