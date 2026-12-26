package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

@Schema(name = "ImportPlanItemsRequest", description = "Atomically import timeline blocks over a date range (up to 366 days, 1 to 5000 items).")
public record ImportPlanItemsRequest(
        @NotNull(message = "Start date is required")
        @Schema(description = "Inclusive range start date (YYYY-MM-DD)", example = "2027-01-01", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate from,

        @NotNull(message = "End date is required")
        @Schema(description = "Inclusive range end date (YYYY-MM-DD, at most 366 days from start)", example = "2027-01-31", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate to,

        @NotNull(message = "replaceExisting flag is required")
        @Schema(description = "If true, existing PLANNED and SKIPPED items in [from, to] are removed before importing (DONE and RUNNING items are kept)", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        Boolean replaceExisting,

        @NotNull(message = "Items list is required")
        @Size(min = 1, max = 5000, message = "Import must contain between 1 and 5000 items")
        @Schema(description = "Timeline blocks to create within [from, to]", requiredMode = Schema.RequiredMode.REQUIRED)
        List<@Valid ImportPlanItemDto> items
) {}
