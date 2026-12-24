package com.personalos.planner.dto;

import com.personalos.finance.dto.PlannedPaymentResponse;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(name = "CalendarDayResponse", description = "Single day slice inside a week or month calendar range.")
public record CalendarDayResponse(
        @Schema(description = "Local date (YYYY-MM-DD)", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Filtered plan items for this date ordered by start time", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlanItemResponse> items,

        @Schema(description = "Planned finance payments due on this date (empty when none or when Finance module is disabled)", requiredMode = Schema.RequiredMode.REQUIRED)
        List<PlannedPaymentResponse> payments
) {}
