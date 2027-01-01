package com.personalos.notification;

import com.personalos.common.config.AppProperties;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.notification.dto.PushPayload;
import com.personalos.notification.service.DailyReminderService;
import com.personalos.notification.service.PushEndpointValidator;
import com.personalos.notification.service.VapidKeyHolder;
import com.personalos.notification.service.WebPushCrypto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("Web Push endpoint validation, VAPID keys, and RFC 8291 aes128gcm crypto")
class WebPushCryptoAndValidatorUnitTest {

    private static AppProperties propsWithPush(String pub, String priv) {
        return new AppProperties(
                new AppProperties.CorsProperties(List.of("http://localhost:3000")),
                new AppProperties.SecurityProperties(false, true, 10, 15, 60),
                new AppProperties.MailProperties("no-reply@example.com", "http://localhost:3000"),
                new AppProperties.AudioProperties("", "", "", ""),
                new AppProperties.PushProperties(pub, priv, "mailto:test@example.com"),
                new AppProperties.MobileProperties("1.0.0")
        );
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "https://fcm.googleapis.com/fcm/send/abc123",
            "https://updates.push.services.mozilla.com/wpush/v2/token",
            "https://web.push.apple.com/QBSomeToken",
            "https://wns2-par02p.notify.windows.com/w/?token=xyz"
    })
    @DisplayName("Should allow official HTTPS browser push service hosts")
    void shouldAllowValidEndpoints(String endpoint) {
        assertThatNoException().isThrownBy(() -> PushEndpointValidator.validateAndParse(endpoint));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "http://fcm.googleapis.com/fcm/send/abc",
            "https://evil.example.com/push",
            "https://127.0.0.1/push",
            "https://localhost/push",
            "https://169.254.169.254/latest/meta-data",
            "https://fake-fcm.googleapis.com/send/abc",
            "https://fcm.googleapis.com.evil.com/send/abc",
            "https://push.apple.com/no-subdomain",
            "https://notify.windows.com/no-subdomain",
            "https://evilpush.apple.com/abc",
            "https://user:pass@fcm.googleapis.com/send/abc",
            "https://fcm.googleapis.com:8443/send/abc"
    })
    @DisplayName("Should reject non-HTTPS, non-allowlisted, or SSRF push endpoints")
    void shouldRejectDisallowedEndpoints(String endpoint) {
        assertThatThrownBy(() -> PushEndpointValidator.validateAndParse(endpoint))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    @DisplayName("Should start cleanly without VAPID keys and fail fast when only one key is set")
    void shouldRequireBothOrNeitherVapidKey() {
        VapidKeyHolder empty = new VapidKeyHolder(propsWithPush("", ""));
        assertThat(empty.isConfigured()).isFalse();
        assertThat(empty.publicKeyBase64Url()).isNull();

        KeyPair kp = WebPushCrypto.generateP256KeyPair();
        String pub = WebPushCrypto.encodeBase64Url(WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) kp.getPublic()));
        String priv = WebPushCrypto.encodeBase64Url(WebPushCrypto.encodePrivateKeyScalar((ECPrivateKey) kp.getPrivate()));

        assertThatThrownBy(() -> new VapidKeyHolder(propsWithPush(pub, "")))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("VAPID_PUBLIC_KEY");
        assertThatThrownBy(() -> new VapidKeyHolder(propsWithPush("", priv)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("VAPID_PRIVATE_KEY");

        VapidKeyHolder configured = new VapidKeyHolder(propsWithPush(pub, priv));
        assertThat(configured.isConfigured()).isTrue();
        assertThat(configured.publicKeyBase64Url()).isEqualTo(pub);
    }

    @Test
    @DisplayName("Should round-trip RFC 8291 aes128gcm payload and verify RFC 8292 VAPID ES256 JWT signature")
    void shouldEncryptDecryptAes128GcmAndSignVapidJwt() throws Exception {
        KeyPair uaKp = WebPushCrypto.generateP256KeyPair();
        byte[] uaPubBytes = WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) uaKp.getPublic());
        byte[] authSecret = new byte[16];
        new SecureRandom().nextBytes(authSecret);

        String originalJson = "{\"title\":\"2 habits left today\",\"body\":\"Read 20 pages, Meditate\",\"url\":\"/habits\"}";
        byte[] encrypted = WebPushCrypto.encryptAes128Gcm(
                originalJson.getBytes(StandardCharsets.UTF_8),
                WebPushCrypto.encodeBase64Url(uaPubBytes),
                WebPushCrypto.encodeBase64Url(authSecret)
        );
        assertThat(new String(encrypted, StandardCharsets.ISO_8859_1)).doesNotContain("Read 20 pages");

        byte[] decrypted = WebPushCrypto.decryptAes128Gcm(
                encrypted,
                (ECPrivateKey) uaKp.getPrivate(),
                uaPubBytes,
                authSecret
        );
        assertThat(new String(decrypted, StandardCharsets.UTF_8)).isEqualTo(originalJson);

        // Verify VAPID JWT signature
        KeyPair vapidKp = WebPushCrypto.generateP256KeyPair();
        String vapidPubB64 = WebPushCrypto.encodeBase64Url(
                WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) vapidKp.getPublic())
        );
        String header = WebPushCrypto.buildVapidAuthorizationHeader(
                URI.create("https://fcm.googleapis.com/fcm/send/token-123"),
                "mailto:test@example.com",
                vapidPubB64,
                (ECPrivateKey) vapidKp.getPrivate(),
                Instant.parse("2027-01-13T18:00:00Z")
        );
        assertThat(header).startsWith("vapid t=").endsWith(", k=" + vapidPubB64);

        String jwt = header.substring("vapid t=".length(), header.indexOf(", k="));
        String[] parts = jwt.split("\\.");
        assertThat(parts).hasSize(3);

        Signature verifier = Signature.getInstance("SHA256withECDSAinP1363Format");
        verifier.initVerify(vapidKp.getPublic());
        verifier.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
        assertThat(verifier.verify(WebPushCrypto.decodeBase64Url(parts[2]))).isTrue();
    }

    @Test
    @DisplayName("Should compose lock-screen-safe reminder payloads with in-app URLs and no bill names or amounts")
    void shouldComposeLockScreenSafePayloads() {
        PushPayload habitsOnly = DailyReminderService.composePayload(List.of("Read 20 pages", "Meditate"), 0, false);
        assertThat(habitsOnly.title()).isEqualTo("2 habits left today");
        assertThat(habitsOnly.body()).isEqualTo("Read 20 pages, Meditate");
        assertThat(habitsOnly.url()).isEqualTo("/habits");

        PushPayload billOnly = DailyReminderService.composePayload(List.of(), 1, false);
        assertThat(billOnly.title()).isEqualTo("Bill due in 2 days");
        assertThat(billOnly.url()).isEqualTo("/finance");

        PushPayload reviewOnly = DailyReminderService.composePayload(List.of(), 0, true);
        assertThat(reviewOnly.title()).isEqualTo("Weekly review is ready");
        assertThat(reviewOnly.url()).isEqualTo("/review");
    }
}
