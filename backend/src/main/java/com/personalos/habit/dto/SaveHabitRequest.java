package com.personalos.habit.dto;

import com.personalos.habit.model.HabitSource;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(name = "SaveHabitRequest", description = "Create or replace habit details and weekly schedule")
public record SaveHabitRequest(
        @NotBlank(message = "Habit name is required")
        @Size(min = 1, max = 120, message = "Habit name must be at most 120 characters")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, minLength = 1, maxLength = 120, example = "Read 20 pages")
        String name,

        @NotNull(message = "Habit source is required")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED)
        HabitSource source,

        @NotNull(message = "Scheduled days are required")
        @Size(min = 1, max = 7, message = "At least one scheduled day is required")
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
        List<@NotNull @Min(1) @Max(7) Integer> scheduledDays
) {}
