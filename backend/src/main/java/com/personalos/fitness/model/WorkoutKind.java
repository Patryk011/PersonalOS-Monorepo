package com.personalos.fitness.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WorkoutKind", description = "Whether a workout is strength training or another activity (e.g. run, cycling)", enumAsRef = true)
public enum WorkoutKind {
    STRENGTH,
    OTHER
}
