package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Schema(name = "ApplyDayTemplateRequest", description = "Apply a saved day template to a target date.")
public record ApplyDayTemplateRequest(
        @NotNull(message = "Target date is required")
        @Schema(description = "Local date to populate (YYYY-MM-DD)", example = "2027-01-14", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate date,

        @Schema(description = "If true, existing planned items on that date are replaced before applying the template", example = "false")
        Boolean replaceExisting
) {
    public ApplyDayTemplateRequest {
        if (replaceExisting == null) {
            replaceExisting = Boolean.FALSE;
        }
    }
}
