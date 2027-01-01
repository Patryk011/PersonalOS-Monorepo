package com.personalos.notification.service;

import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ValidationFieldError;

import java.net.URI;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

public final class PushEndpointValidator {

    private static final Set<String> ALLOWED_EXACT_HOSTS = Set.of(
            "fcm.googleapis.com",
            "updates.push.services.mozilla.com"
    );
    private static final List<String> ALLOWED_SUFFIXES = List.of(
            ".push.apple.com",
            ".notify.windows.com"
    );
    private static final Pattern VALID_HOST_PATTERN = Pattern.compile(
            "^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$"
    );

    private PushEndpointValidator() {}

    public static URI validateAndParse(String rawEndpoint) {
        if (rawEndpoint == null || rawEndpoint.isBlank()) {
            throw invalid("Push endpoint is required");
        }
        String trimmed = rawEndpoint.trim();
        URI uri;
        try {
            uri = URI.create(trimmed);
        } catch (IllegalArgumentException ex) {
            throw invalid("Push endpoint must be a valid HTTPS URL");
        }

        if (!"https".equalsIgnoreCase(uri.getScheme())) {
            throw invalid("Push endpoint must use HTTPS");
        }
        if (uri.getRawUserInfo() != null) {
            throw invalid("Push endpoint must not contain user info");
        }
        int port = uri.getPort();
        if (port != -1 && port != 443) {
            throw invalid("Push endpoint must use standard HTTPS port");
        }
        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw invalid("Push endpoint must include a valid host");
        }
        String normalizedHost = host.toLowerCase(Locale.ROOT);
        if (!VALID_HOST_PATTERN.matcher(normalizedHost).matches() || !isAllowedHost(normalizedHost)) {
            throw invalid("Push endpoint host is not allowed");
        }
        return uri;
    }

    public static boolean isAllowedHost(String normalizedHost) {
        if (ALLOWED_EXACT_HOSTS.contains(normalizedHost)) {
            return true;
        }
        for (String suffix : ALLOWED_SUFFIXES) {
            if (normalizedHost.endsWith(suffix) && normalizedHost.length() > suffix.length()) {
                return true;
            }
        }
        return false;
    }

    private static InvalidRequestException invalid(String message) {
        return new InvalidRequestException(
                "INVALID_PUSH_ENDPOINT",
                message,
                List.of(new ValidationFieldError("endpoint", "INVALID_PUSH_ENDPOINT", message))
        );
    }
}
