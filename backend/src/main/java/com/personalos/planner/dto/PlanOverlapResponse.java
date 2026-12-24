package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "PlanOverlapResponse", description = "Pair of non-skipped plan items whose time intervals overlap.")
public record PlanOverlapResponse(
        @Schema(description = "Earlier plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID firstItemId,

        @Schema(description = "Overlapping plan item identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID secondItemId,

        @Schema(description = "Duration of the overlap in seconds", example = "2700", requiredMode = Schema.RequiredMode.REQUIRED)
        int overlapSeconds
) {}
