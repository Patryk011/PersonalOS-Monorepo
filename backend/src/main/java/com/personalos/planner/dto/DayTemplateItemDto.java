package com.personalos.planner.dto;

import com.personalos.common.model.PlanItemType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(name = "DayTemplateItem", description = "Single block definition inside a reusable day template.")
public record DayTemplateItemDto(
        @NotBlank(message = "Title is required")
        @Size(min = 1, max = 200)
        @Schema(description = "Block title", example = "Morning meditation", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @NotNull(message = "Type is required")
        @Schema(description = "Block category", requiredMode = Schema.RequiredMode.REQUIRED)
        PlanItemType type,

        @NotBlank(message = "Start time is required")
        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Start time must be in HH:mm format")
        @Schema(description = "Local start time (HH:mm)", example = "07:00", requiredMode = Schema.RequiredMode.REQUIRED)
        String startTime,

        @NotNull(message = "Duration is required")
        @Min(value = 300, message = "Duration must be at least 5 minutes")
        @Max(value = 86400, message = "Duration must be at most 24 hours")
        @Schema(description = "Planned duration in seconds", example = "1200", requiredMode = Schema.RequiredMode.REQUIRED)
        Integer durationSeconds,

        @Size(max = 255)
        @Schema(description = "Optional secondary detail", nullable = true)
        String detail
) {}
