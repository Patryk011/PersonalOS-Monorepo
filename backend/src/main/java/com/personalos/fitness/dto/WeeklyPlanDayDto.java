package com.personalos.fitness.dto;

import com.personalos.fitness.model.WorkoutKind;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(name = "WeeklyPlanDayDto", description = "Single day inside a user's recurring weekly training plan.")
public record WeeklyPlanDayDto(
        @NotNull @Min(1) @Max(7)
        @Schema(description = "ISO day of week (1 = Monday .. 7 = Sunday)", example = "3", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer dayOfWeek,

        @Size(max = 160)
        @Schema(description = "Planned workout title, or null on a recovery day", example = "Upper body", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String workoutTitle,

        @NotNull
        @Schema(description = "Workout kind", requiredMode = Schema.RequiredMode.REQUIRED)
        WorkoutKind kind,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Planned time must be in HH:mm format")
        @Schema(description = "Planned local start time (HH:mm), or null", example = "17:30", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String plannedTime,

        @Schema(description = "True if this weekday is a recovery day", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean recoveryDay,

        @Size(max = 30, message = "A planned workout day can contain at most 30 exercises")
        @Schema(description = "Optional planned exercises (sets, reps, weight) for this workout day")
        List<@Valid PlannedExerciseDto> exercises
) {
    public WeeklyPlanDayDto {
        if (exercises == null) {
            exercises = List.of();
        }
    }
}
