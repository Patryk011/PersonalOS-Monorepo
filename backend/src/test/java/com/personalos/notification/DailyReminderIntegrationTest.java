package com.personalos.notification;

import com.personalos.notification.repository.PushSubscriptionRepository;
import com.personalos.notification.service.WebPushCrypto;
import com.personalos.notification.service.WebPushTransport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Web Push subscriptions and once-daily internal reminder dispatch API")
class DailyReminderIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";
    private static final ZoneId WARSAW = ZoneId.of("Europe/Warsaw");
    private static final KeyPair TEST_VAPID_KEYS = WebPushCrypto.generateP256KeyPair();
    private static final String TEST_VAPID_PUBLIC = WebPushCrypto.encodeBase64Url(
            WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) TEST_VAPID_KEYS.getPublic())
    );
    private static final String TEST_VAPID_PRIVATE = WebPushCrypto.encodeBase64Url(
            WebPushCrypto.encodePrivateKeyScalar((ECPrivateKey) TEST_VAPID_KEYS.getPrivate())
    );

    @DynamicPropertySource
    static void registerVapidProperties(DynamicPropertyRegistry registry) {
        registry.add("app.push.vapid-public-key", () -> TEST_VAPID_PUBLIC);
        registry.add("app.push.vapid-private-key", () -> TEST_VAPID_PRIVATE);
        registry.add("app.push.subject", () -> "mailto:test@personalos.local");
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private PushSubscriptionRepository pushSubscriptionRepository;

    @MockitoBean
    private WebPushTransport webPushTransport;

    @BeforeEach
    void clearState() {
        reset(webPushTransport);
        pushSubscriptionRepository.deleteAll();
    }

    private record AuthSession(UUID userId, Cookie session, Cookie xsrf) {}

    private record BrowserKeys(ECPrivateKey privateKey, byte[] publicBytes, String p256dh, byte[] authBytes, String auth) {}

    private BrowserKeys generateBrowserKeys() {
        KeyPair kp = WebPushCrypto.generateP256KeyPair();
        byte[] pubBytes = WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) kp.getPublic());
        byte[] authBytes = new byte[16];
        new SecureRandom().nextBytes(authBytes);
        return new BrowserKeys(
                (ECPrivateKey) kp.getPrivate(),
                pubBytes,
                WebPushCrypto.encodeBase64Url(pubBytes),
                authBytes,
                WebPushCrypto.encodeBase64Url(authBytes)
        );
    }

    private AuthSession registerUser(String name) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();

        String email = name.toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "securePassword123!"}
                                """.formatted(name, email)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        UUID userId = UUID.fromString(jsonMapper.readTree(regResult.getResponse().getContentAsString()).path("id").asString());
        return new AuthSession(userId, session, xsrf);
    }

    @Test
    @DisplayName("Should reject disallowed hosts, transfer endpoint ownership, encrypt aes128gcm payload, enforce idempotency, and prune 410 subscriptions")
    void shouldValidateHostsTransferOwnershipEncryptPayloadDeduplicateAndPrune410() throws Exception {
        AuthSession alice = registerUser("PushAlice");
        AuthSession bob = registerUser("PushBob");
        BrowserKeys aliceKeys1 = generateBrowserKeys();
        BrowserKeys aliceKeys2 = generateBrowserKeys();
        BrowserKeys bobKeys = generateBrowserKeys();

        // 1. GET /api/v1/push-subscriptions exposes configured VAPID public key
        mockMvc.perform(get("/api/v1/push-subscriptions").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicKey").value(TEST_VAPID_PUBLIC));

        // 2. Disallowed endpoint hosts -> 400
        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "https://evil.example.com/push/1", "p256dh": "%s", "auth": "%s"}
                                """.formatted(aliceKeys1.p256dh(), aliceKeys1.auth())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PUSH_ENDPOINT"));

        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "http://fcm.googleapis.com/fcm/send/insecure", "p256dh": "%s", "auth": "%s"}
                                """.formatted(aliceKeys1.p256dh(), aliceKeys1.auth())))
                .andExpect(status().isBadRequest());

        // 3. Shared browser endpoint transfers from Alice to Bob when Bob saves it last
        String sharedEndpoint = "https://fcm.googleapis.com/fcm/send/shared-" + UUID.randomUUID();
        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "%s", "p256dh": "%s", "auth": "%s"}
                                """.formatted(sharedEndpoint, aliceKeys1.p256dh(), aliceKeys1.auth())))
                .andExpect(status().isNoContent());

        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "%s", "p256dh": "%s", "auth": "%s"}
                                """.formatted(sharedEndpoint, bobKeys.p256dh(), bobKeys.auth())))
                .andExpect(status().isNoContent());

        assertThat(pushSubscriptionRepository.findByEndpoint(sharedEndpoint))
                .isPresent()
                .get()
                .extracting(s -> s.getUserId())
                .isEqualTo(bob.userId());

        // Alice trying to remove Bob's taken-over endpoint does NOT delete Bob's subscription
        mockMvc.perform(post("/api/v1/push-subscriptions/remove")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "%s"}
                                """.formatted(sharedEndpoint)))
                .andExpect(status().isNoContent());
        assertThat(pushSubscriptionRepository.findByEndpoint(sharedEndpoint)).isPresent();

        // 4. Alice saves 2 browsers (Mozilla -> will return 410 Gone; Apple -> will succeed 201)
        String aliceExpiredEndpoint = "https://updates.push.services.mozilla.com/wpush/v2/expired-" + UUID.randomUUID();
        String aliceLiveEndpoint = "https://web.push.apple.com/live-" + UUID.randomUUID();
        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "%s", "p256dh": "%s", "auth": "%s"}
                                """.formatted(aliceExpiredEndpoint, aliceKeys1.p256dh(), aliceKeys1.auth())))
                .andExpect(status().isNoContent());
        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "%s", "p256dh": "%s", "auth": "%s"}
                                """.formatted(aliceLiveEndpoint, aliceKeys2.p256dh(), aliceKeys2.auth())))
                .andExpect(status().isNoContent());

        // Alice has 2 pending habits today; Bob has a bill due in 2 days (sensitive name/amount must NOT appear in push!)
        mockMvc.perform(post("/api/v1/habits")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Read 20 pages", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/habits")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Meditate", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated());

        int dueDay = LocalDate.now(WARSAW).plusDays(2).getDayOfMonth();
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Secret Mortgage XYZ", "expectedAmountMinor": 987654, "dayOfMonth": %d}
                                """.formatted(dueDay)))
                .andExpect(status().isCreated());

        when(webPushTransport.send(eq(URI.create(aliceExpiredEndpoint)), any(), any())).thenReturn(410);
        when(webPushTransport.send(eq(URI.create(aliceLiveEndpoint)), any(), any())).thenReturn(201);
        when(webPushTransport.send(eq(URI.create(sharedEndpoint)), any(), any())).thenReturn(201);

        // 5. Trigger POST /internal/daily-reminder WITHOUT session cookie or CSRF token -> 204 with empty body
        MvcResult firstRun = mockMvc.perform(post("/internal/daily-reminder"))
                .andExpect(status().isNoContent())
                .andReturn();
        assertThat(firstRun.getResponse().getContentAsByteArray()).isEmpty();

        // Capture Alice's live push and decrypt with aliceKeys2 + verify VAPID JWT signature
        ArgumentCaptor<String> aliceAuthCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<byte[]> aliceBodyCaptor = ArgumentCaptor.forClass(byte[].class);
        verify(webPushTransport, times(1)).send(
                eq(URI.create(aliceLiveEndpoint)),
                aliceAuthCaptor.capture(),
                aliceBodyCaptor.capture()
        );

        byte[] decryptedAlice = WebPushCrypto.decryptAes128Gcm(
                aliceBodyCaptor.getValue(),
                aliceKeys2.privateKey(),
                aliceKeys2.publicBytes(),
                aliceKeys2.authBytes()
        );
        JsonNode alicePayload = jsonMapper.readTree(new String(decryptedAlice, StandardCharsets.UTF_8));
        assertThat(alicePayload.path("title").asString()).isEqualTo("2 habits left today");
        assertThat(alicePayload.path("body").asString()).isEqualTo("Read 20 pages, Meditate");
        assertThat(alicePayload.path("url").asString()).isEqualTo("/habits");

        String vapidHeader = aliceAuthCaptor.getValue();
        String jwt = vapidHeader.substring("vapid t=".length(), vapidHeader.indexOf(", k="));
        String[] jwtParts = jwt.split("\\.");
        Signature verifier = Signature.getInstance("SHA256withECDSAinP1363Format");
        verifier.initVerify(TEST_VAPID_KEYS.getPublic());
        verifier.update((jwtParts[0] + "." + jwtParts[1]).getBytes(StandardCharsets.US_ASCII));
        assertThat(verifier.verify(WebPushCrypto.decodeBase64Url(jwtParts[2]))).isTrue();

        // Capture Bob's push -> decrypt and verify NO bill name or amount leaked!
        ArgumentCaptor<byte[]> bobBodyCaptor = ArgumentCaptor.forClass(byte[].class);
        verify(webPushTransport, times(1)).send(
                eq(URI.create(sharedEndpoint)),
                any(),
                bobBodyCaptor.capture()
        );
        String decryptedBob = new String(WebPushCrypto.decryptAes128Gcm(
                bobBodyCaptor.getValue(),
                bobKeys.privateKey(),
                bobKeys.publicBytes(),
                bobKeys.authBytes()
        ), StandardCharsets.UTF_8);
        assertThat(decryptedBob).doesNotContain("Secret Mortgage XYZ").doesNotContain("987654");
        JsonNode bobPayload = jsonMapper.readTree(decryptedBob);
        assertThat(bobPayload.path("title").asString()).isEqualTo("Bill due in 2 days");
        assertThat(bobPayload.path("url").asString()).isEqualTo("/finance");

        // 6. 410 Gone deleted Alice's expired subscription while keeping her live subscription
        assertThat(pushSubscriptionRepository.findByEndpoint(aliceExpiredEndpoint)).isEmpty();
        assertThat(pushSubscriptionRepository.findByEndpoint(aliceLiveEndpoint)).isPresent();

        // 7. Idempotency: second call on the same day sends ZERO additional push messages
        mockMvc.perform(post("/internal/daily-reminder"))
                .andExpect(status().isNoContent());
        verify(webPushTransport, times(1)).send(eq(URI.create(aliceLiveEndpoint)), any(), any());
        verify(webPushTransport, times(1)).send(eq(URI.create(sharedEndpoint)), any(), any());
    }
}
