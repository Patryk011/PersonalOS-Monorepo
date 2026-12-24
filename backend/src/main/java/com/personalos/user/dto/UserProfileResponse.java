package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(name = "UserProfileResponse", description = "Authenticated user's account profile.")
public record UserProfileResponse(
        @Schema(description = "Unique user identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Display name", example = "Alex", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "Account email address", example = "alex@example.com", format = "email", requiredMode = Schema.RequiredMode.REQUIRED)
        String email,

        @Schema(description = "Whether onboarding has been completed", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean onboardingCompleted,

        @Schema(description = "Account creation timestamp in UTC", example = "2027-01-13T10:18:00Z", requiredMode = Schema.RequiredMode.REQUIRED)
        Instant createdAt
) {}
