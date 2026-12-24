package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(name = "FinanceCategoryResponse", description = "A user-defined spending category.")
public record FinanceCategoryResponse(
        @Schema(description = "Category identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Category name", example = "Groceries", requiredMode = Schema.RequiredMode.REQUIRED)
        String name
) {}
