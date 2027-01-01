package com.personalos.habit.dto;

import com.personalos.habit.model.HabitSource;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Schema(name = "HabitResponse", description = "Habit details, streaks, and resolved daily statuses")
public record HabitResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, minLength = 1, maxLength = 120, example = "Read 20 pages")
        String name,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        HabitSource source,

        @ArraySchema(
                minItems = 1,
                maxItems = 7,
                uniqueItems = true,
                arraySchema = @Schema(
                        requiredMode = Schema.RequiredMode.REQUIRED,
                        description = "Days of the week, 1 is Monday and 7 is Sunday"
                ),
                schema = @Schema(minimum = "1", maximum = "7")
        )
        List<Integer> scheduledDays,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate startDate,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, minimum = "0")
        int currentStreak,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, minimum = "0")
        int bestStreak,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        List<HabitDayResponse> days
) {}
