package com.personalos.planner.dto;

import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "CreatePlanItemRequest", description = "Create a scheduled block on a day's timeline.")
public record CreatePlanItemRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 1, max = 200, message = "Title must be between 1 and 200 characters")
        @Schema(description = "Block title", example = "Reply to the landlord", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @NotNull(message = "Type is required")
        @Schema(description = "Block category", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemType type,

        @NotNull(message = "Date is required")
        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @NotBlank(message = "Start time is required")
        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Planned local start time (HH:mm)", example = "16:00", pattern = "^([01]\\d|2[0-3]):[0-5]\\d$", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @NotNull(message = "Duration is required")
        @Min(value = 300, message = "Duration must be at least 5 minutes")
        @Max(value = 86400, message = "Duration must be at most 24 hours")
        @Schema(description = "Planned duration in seconds", example = "1200", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer durationSeconds,

        @Schema(description = "Optional linked task identifier", format = "uuid", nullable = true)
        UUID taskId,

        @Size(max = 255, message = "Detail must be at most 255 characters")
        @Schema(description = "Optional secondary label shown on timeline", example = "Finish client proposal", nullable = true)
        String detail
) {}
