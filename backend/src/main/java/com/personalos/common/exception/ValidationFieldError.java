package com.personalos.common.exception;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ValidationFieldError", description = "Single field validation failure.")
public record ValidationFieldError(
        @Schema(description = "Name of the invalid field", example = "email", requiredMode = Schema.RequiredMode.REQUIRED)
        String field,

        @Schema(description = "Machine-readable validation code", example = "EMAIL_INVALID", requiredMode = Schema.RequiredMode.REQUIRED)
        String code,

        @Schema(description = "Human-readable validation message", example = "Enter a valid email address", requiredMode = Schema.RequiredMode.REQUIRED)
        String message
) {}
