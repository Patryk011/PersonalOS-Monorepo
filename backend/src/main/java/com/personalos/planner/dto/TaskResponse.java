package com.personalos.planner.dto;

import com.personalos.common.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "TaskResponse", description = "A user task or daily priority.")
public record TaskResponse(
        @Schema(description = "Task identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Task title", example = "Book dentist appointment", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Optional task notes", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        String notes,

        @Schema(description = "Optional estimated duration in seconds", example = "1800", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer estimatedSeconds,

        @Schema(description = "Current status", requiredMode = Schema.RequiredMode.REQUIRED)
        TaskStatus status,

        @Schema(description = "Date this task is a top priority for, or null", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        LocalDate priorityDate,

        @Schema(description = "Priority rank (1–3) if priorityDate is set, otherwise null", example = "1", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Integer priorityRank,

        @Schema(description = "Creation timestamp in UTC", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant createdAt
) {}
