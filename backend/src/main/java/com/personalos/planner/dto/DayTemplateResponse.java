package com.personalos.planner.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

@Schema(name = "DayTemplateResponse", description = "A saved reusable day template.")
public record DayTemplateResponse(
        @Schema(description = "Template identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Template name", example = "Typical workday", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Whether this is the user's default template", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean defaultTemplate,

        @Schema(description = "Blocks ordered by start time", requiredMode = Schema.RequiredMode.REQUIRED)
        List<DayTemplateItemDto> items
) {}
