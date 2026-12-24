package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(name = "DailyPlanResponse", description = "Chronological plan items and any detected overlaps for a single day.")
public record DailyPlanResponse(
        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Plan items ordered by start time", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlanItemResponse> items,

        @Schema(description = "Detected time overlaps between non-skipped items (informational only)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlanOverlapResponse> overlaps
) {}
