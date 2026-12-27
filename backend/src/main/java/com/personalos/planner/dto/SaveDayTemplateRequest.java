package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(name = "SaveDayTemplateRequest", description = "Create or replace a reusable day template.")
public record SaveDayTemplateRequest(
        @NotBlank(message = "Template name is required")
        @Size(min = 1, max = 100)
        @Schema(description = "Template name", example = "Typical workday", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Whether this template is the default day template", example = "true")
        Boolean defaultTemplate,

        @NotNull(message = "Items list is required")
        @Size(max = 50, message = "A day template can contain at most 50 items")
        @Schema(description = "Blocks included in this template", requiredMode = Schema.RequiredMode.REQUIRED)
        List<@Valid DayTemplateItemDto> items
) {
    public SaveDayTemplateRequest {
        if (defaultTemplate == null) {
            defaultTemplate = Boolean.FALSE;
        }
    }
}
