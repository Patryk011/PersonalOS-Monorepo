package com.personalos.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(name = "SavePushSubscriptionRequest", description = "Browser Web Push subscription details")
public record SavePushSubscriptionRequest(
        @NotBlank(message = "Endpoint is required")
        @Size(max = 1000, message = "Endpoint must be at most 1000 characters")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 1000)
        String endpoint,

        @NotBlank(message = "p256dh key is required")
        @Size(max = 200, message = "p256dh must be at most 200 characters")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 200)
        String p256dh,

        @NotBlank(message = "auth secret is required")
        @Size(max = 100, message = "auth must be at most 100 characters")
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 100)
        String auth
) {}
