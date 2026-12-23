package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(name = "CreateTaskRequest", description = "Create a task or daily priority.")
public record CreateTaskRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 1, max = 200, message = "Title must be between 1 and 200 characters")
        @Schema(description = "Task title", example = "Book dentist appointment", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Size(max = 2000, message = "Notes must be at most 2000 characters")
        @Schema(description = "Optional task notes", nullable = true)
        String notes,

        @Min(value = 300, message = "Estimated duration must be at least 5 minutes")
        @Max(value = 43200, message = "Estimated duration must be at most 12 hours")
        @Schema(description = "Optional estimated duration in seconds", example = "1800", nullable = true)
        Integer estimatedSeconds,

        @Schema(description = "Optional date (YYYY-MM-DD) to mark this task as one of up to three daily priorities", example = "2027-01-13", nullable = true)
        LocalDate priorityDate,

        @Min(value = 1, message = "Priority rank must be between 1 and 3")
        @Max(value = 3, message = "Priority rank must be between 1 and 3")
        @Schema(description = "Optional rank (1–3) when priorityDate is set", example = "1", nullable = true)
        Integer priorityRank
) {}
