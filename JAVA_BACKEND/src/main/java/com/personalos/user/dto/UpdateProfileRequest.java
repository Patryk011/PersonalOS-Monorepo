package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

@Schema(name = "UpdateProfileRequest", description = "Partial update for the authenticated user's profile.")
public record UpdateProfileRequest(
        @Size(min = 1, max = 100, message = "Name must be between 1 and 100 characters")
        @Schema(description = "Updated display name", example = "Alex", nullable = true)
        String name,

        @Email(message = "Enter a full email address, like alex@example.com")
        @Size(max = 255, message = "Email must be at most 255 characters")
        @Schema(description = "Updated email address", example = "alex@example.com", format = "email", nullable = true)
        String email,

        @Schema(description = "Whether initial onboarding has been finished or skipped", example = "true", nullable = true)
        Boolean onboardingCompleted
) {}
