package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "ConfirmPasswordResetRequest", description = "Set a new password using a valid reset token.")
public record ConfirmPasswordResetRequest(
        @NotBlank(message = "Reset token is required")
        @Size(max = 256)
        @Schema(description = "Single-use password reset token from email link", requiredMode = Schema.RequiredMode.REQUIRED)
        String token,

        @NotBlank(message = "New password is required")
        @Size(min = 10, max = 128, message = "Password must be at least 10 characters")
        @Schema(description = "New account password (at least 10 characters)", minLength = 10, maxLength = 128, format = "password", requiredMode = Schema.RequiredMode.REQUIRED)
        String password
) {}
