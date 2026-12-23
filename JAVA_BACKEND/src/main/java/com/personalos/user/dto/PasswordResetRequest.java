package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "PasswordResetRequest", description = "Request a password reset link by email.")
public record PasswordResetRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a full email address, like alex@example.com")
        @Size(max = 255)
        @Schema(description = "Account email address", example = "alex@example.com", format = "email", requiredMode = Schema.RequiredMode.REQUIRED)
        String email
) {}
