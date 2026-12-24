package com.personalos.planner.dto;

import com.personalos.common.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "UpdateTaskRequest", description = "Partial update for an existing task.")
public record UpdateTaskRequest(
        @Size(min = 1, max = 200, message = "Title must be between 1 and 200 characters")
        @Schema(description = "Updated task title", example = "Book dentist appointment", nullable = true)
        String title,

        @Size(max = 2000, message = "Notes must be at most 2000 characters")
        @Schema(description = "Updated notes", nullable = true)
        String notes,

        @Min(value = 300, message = "Estimated duration must be at least 5 minutes")
        @Max(value = 43200, message = "Estimated duration must be at most 12 hours")
        @Schema(description = "Updated estimated duration in seconds", example = "1800", nullable = true)
        Integer estimatedSeconds,

        @Schema(description = "Updated status")
        TaskStatus status,

        @Schema(description = "Assign as a priority for this date (YYYY-MM-DD)", example = "2027-01-13", nullable = true)
        LocalDate priorityDate,

        @Min(value = 1, message = "Priority rank must be between 1 and 3")
        @Max(value = 3, message = "Priority rank must be between 1 and 3")
        @Schema(description = "Priority rank (1–3)", example = "1", nullable = true)
        Integer priorityRank,

        @Schema(description = "Set true to remove this task from daily priorities", example = "false", nullable = true)
        Boolean clearPriority
) {}
