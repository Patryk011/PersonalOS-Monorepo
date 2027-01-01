package com.personalos.notification.service;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Component
public class HttpWebPushTransport implements WebPushTransport {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);
    private static final String DEFAULT_TTL_SECONDS = "86400";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NEVER)
            .connectTimeout(CONNECT_TIMEOUT)
            .build();

    @Override
    public int send(URI endpoint, String vapidAuthorizationHeader, byte[] encryptedBody) {
        // Defense in depth: re-validate endpoint host and scheme before any outbound HTTP call
        URI validated = PushEndpointValidator.validateAndParse(endpoint.toString());
        HttpRequest request = HttpRequest.newBuilder(validated)
                .timeout(REQUEST_TIMEOUT)
                .header("Authorization", vapidAuthorizationHeader)
                .header("TTL", DEFAULT_TTL_SECONDS)
                .header("Content-Encoding", "aes128gcm")
                .header("Content-Type", "application/octet-stream")
                .POST(HttpRequest.BodyPublishers.ofByteArray(encryptedBody))
                .build();
        try {
            HttpResponse<Void> response = httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            return response.statusCode();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Push HTTP request interrupted", ex);
        } catch (IOException ex) {
            throw new IllegalStateException("Push HTTP request failed", ex);
        }
    }
}
