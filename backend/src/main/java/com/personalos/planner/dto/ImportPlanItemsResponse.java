package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ImportPlanItemsResponse", description = "Summary of a completed bulk plan import.")
public record ImportPlanItemsResponse(
        @Schema(description = "Number of new plan items created", example = "42", requiredMode = Schema.RequiredMode.REQUIRED)
        int createdCount,

        @Schema(description = "Number of existing PLANNED or SKIPPED items replaced in the range", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
        int replacedCount
) {}
