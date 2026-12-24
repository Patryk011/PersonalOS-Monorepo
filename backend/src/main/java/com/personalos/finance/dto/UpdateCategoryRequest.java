package com.personalos.finance.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "UpdateCategoryRequest", description = "Rename an expense category.")
public record UpdateCategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(min = 1, max = 80)
        @Schema(description = "Updated category name", example = "Food & Groceries", requiredMode = Schema.RequiredMode.REQUIRED)
        String name
) {}
