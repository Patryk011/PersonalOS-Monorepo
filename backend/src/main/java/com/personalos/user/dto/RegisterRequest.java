package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "RegisterRequest", description = "Payload for creating a new account.")
public record RegisterRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 1, max = 100, message = "Name must be between 1 and 100 characters")
        @Schema(description = "Display name", example = "Alex", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a full email address, like alex@example.com")
        @Size(max = 255, message = "Email must be at most 255 characters")
        @Schema(description = "Account email address", example = "alex@example.com", format = "email", requiredMode = Schema.RequiredMode.REQUIRED)
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 10, max = 128, message = "Password must be at least 10 characters")
        @Schema(description = "Account password (at least 10 characters)", minLength = 10, maxLength = 128, format = "password", requiredMode = Schema.RequiredMode.REQUIRED)
        String password
) {}
