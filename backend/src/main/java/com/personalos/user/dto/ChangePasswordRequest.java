package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "ChangePasswordRequest", description = "Change password for the currently signed-in user.")
public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required")
        @Size(max = 128)
        @Schema(description = "Current account password", format = "password", requiredMode = Schema.RequiredMode.REQUIRED)
        String currentPassword,

        @NotBlank(message = "New password is required")
        @Size(min = 10, max = 128, message = "New password must be at least 10 characters")
        @Schema(description = "New account password (at least 10 characters)", minLength = 10, maxLength = 128, format = "password", requiredMode = Schema.RequiredMode.REQUIRED)
        String newPassword
) {}
