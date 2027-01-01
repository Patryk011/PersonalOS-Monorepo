package com.personalos.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PushConfigResponse", description = "Public push configuration needed by browsers to subscribe")
public record PushConfigResponse(
        @Schema(
                requiredMode = Schema.RequiredMode.REQUIRED,
                nullable = true,
                description = "VAPID public key, base64url. Null when the server has no keys."
        )
        String publicKey
) {}
