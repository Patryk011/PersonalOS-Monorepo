package com.personalos.meditation.dto;

import com.personalos.dashboard.dto.DashboardMeditationSlot;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(name = "MeditationDayRegularityResponse", description = "Morning and evening meditation status for a single day.")
public record MeditationDayRegularityResponse(
        @Schema(description = "Local date (YYYY-MM-DD)", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "Morning slot status", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardMeditationSlot morning,

        @Schema(description = "Evening slot status", requiredMode = Schema.RequiredMode.REQUIRED)
        DashboardMeditationSlot evening
) {}
