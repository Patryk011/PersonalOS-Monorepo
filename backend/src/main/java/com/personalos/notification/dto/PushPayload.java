package com.personalos.notification.dto;

public record PushPayload(
        String title,
        String body,
        String url
) {}
