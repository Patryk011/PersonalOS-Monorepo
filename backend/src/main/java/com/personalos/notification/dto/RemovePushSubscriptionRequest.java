package com.personalos.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "RemovePushSubscriptionRequest", description = "Push endpoint to unsubscribe")
public record RemovePushSubscriptionRequest(
        @NotBlank(message = "Endpoint is required")
        @Size(max = 1000, message = "Endpoint must be at most 1000 characters")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 1000)
        String endpoint
) {}
