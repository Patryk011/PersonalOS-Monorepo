package com.personalos.fitness.dto;

import com.personalos.fitness.model.WorkoutKind;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "CreateWorkoutRequest", description = "Start an in-progress workout, repeat a previous workout, or directly log a completed activity.")
public record CreateWorkoutRequest(
        @Schema(description = "Client-generated UUID for idempotent creation", format = "uuid", nullable = true)
        UUID clientId,

        @NotBlank(message = "Workout title is required")
        @Size(min = 1, max = 160)
        @Schema(description = "Workout name", example = "Upper body", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @NotNull(message = "Workout kind is required")
        @Schema(description = "Strength training or other activity", requiredMode = Schema.RequiredMode.REQUIRED)
        WorkoutKind kind,

        @Schema(description = "Local date (defaults to today in user's timezone)", example = "2027-01-13", nullable = true)
        LocalDate date,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Optional local start time (HH:mm) when logging a completed workout", example = "17:30", nullable = true)
        String startTime,

        @Schema(description = "If true, immediately saves the workout as COMPLETED (e.g. for logging a run or cycling)", example = "false", nullable = true)
        Boolean completed,

        @Min(0) @Max(86400)
        @Schema(description = "Duration in seconds when logging a completed workout", example = "3240", nullable = true)
        Integer durationSeconds,

        @Min(0) @Max(1000000)
        @Schema(description = "Optional distance in meters (e.g. 5000 for 5 km)", example = "5000", nullable = true)
        Integer distanceMeters,

        @Schema(description = "Optional previous workout ID whose sets should be copied as uncompleted template sets", format = "uuid", nullable = true)
        UUID repeatFromWorkoutId,

        @Schema(description = "If true and repeatFromWorkoutId is null, copies sets from the most recent completed workout with the same title", example = "false", nullable = true)
        Boolean repeatLastByTitle,

        @Size(max = 2000)
        @Schema(description = "Optional workout note", nullable = true)
        String note,

        @Schema(description = "Optional linked plan item identifier", format = "uuid", nullable = true)
        UUID planItemId,

        @Schema(description = "Optional initial sets", nullable = true)
        List<@Valid WorkoutSetInput> sets
) {}
