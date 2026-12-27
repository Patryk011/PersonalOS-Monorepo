package com.personalos.user.dto;

import java.util.UUID;

public record NotificationRecipient(
        UUID userId,
        String name,
        String email,
        UserSettingsResponse settings
) {}
