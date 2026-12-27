package com.personalos.mobile.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MobileVersionResponse", description = "Minimum supported mobile app version.")
public record MobileVersionResponse(
        @Schema(description = "Minimum required semantic version of the mobile app", example = "1.0.0", requiredMode = Schema.RequiredMode.REQUIRED)
        String minimumVersion
) {}
