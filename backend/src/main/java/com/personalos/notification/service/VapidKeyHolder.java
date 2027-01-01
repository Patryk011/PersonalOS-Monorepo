package com.personalos.notification.service;

import com.personalos.common.config.AppProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.security.interfaces.ECPrivateKey;

@Slf4j
@Component
public class VapidKeyHolder {

    private final boolean configured;
    private final String publicKeyBase64Url;
    private final ECPrivateKey privateKey;
    private final String subject;

    public VapidKeyHolder(AppProperties appProperties) {
        AppProperties.PushProperties push = appProperties.push();
        if (push == null || push.isCompletelyEmpty()) {
            this.configured = false;
            this.publicKeyBase64Url = null;
            this.privateKey = null;
            this.subject = null;
            log.atInfo().log("Web Push VAPID keys are not configured; push config will return null and daily reminder dispatch is disabled");
            return;
        }
        if (!push.isConfigured()) {
            throw new IllegalStateException(
                    "Incomplete Web Push configuration: both VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be set, or neither"
            );
        }

        // Fail fast on malformed VAPID keys at startup
        WebPushCrypto.decodeUncompressedPublicKey(push.vapidPublicKey());
        ECPrivateKey parsedPrivate = WebPushCrypto.decodeVapidPrivateKey(push.vapidPrivateKey());

        this.configured = true;
        this.publicKeyBase64Url = push.vapidPublicKey().trim();
        this.privateKey = parsedPrivate;
        this.subject = push.effectiveSubject();
    }

    public boolean isConfigured() {
        return configured;
    }

    public String publicKeyBase64Url() {
        return publicKeyBase64Url;
    }

    public ECPrivateKey privateKey() {
        return privateKey;
    }

    public String subject() {
        return subject;
    }
}
