package com.personalos.notification.service;

import java.net.URI;

public interface WebPushTransport {

    /**
     * Sends an already encrypted {@code aes128gcm} payload to a push service endpoint.
     *
     * @return HTTP status code returned by the push service
     */
    int send(URI endpoint, String vapidAuthorizationHeader, byte[] encryptedBody);
}
