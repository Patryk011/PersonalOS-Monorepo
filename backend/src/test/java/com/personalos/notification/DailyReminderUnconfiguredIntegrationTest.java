package com.personalos.notification;

import com.personalos.notification.service.WebPushCrypto;
import com.personalos.notification.service.WebPushTransport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.security.KeyPair;
import java.security.SecureRandom;
import java.security.interfaces.ECPublicKey;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Web Push behavior when VAPID keys are not configured")
class DailyReminderUnconfiguredIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WebPushTransport webPushTransport;

    @Test
    @DisplayName("Should return null publicKey and send nothing on daily reminder when VAPID keys are omitted")
    void shouldReturnNullPublicKeyAndNoOpWhenKeysMissing() throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();

        String email = "push-nokeys-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "NoKeys", "email": "%s", "password": "securePassword123!"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();

        // publicKey is null when server has no VAPID keys
        mockMvc.perform(get("/api/v1/push-subscriptions").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicKey").value(nullValue()));

        // Even with a saved subscription and pending habit, /internal/daily-reminder is a 204 no-op
        KeyPair kp = WebPushCrypto.generateP256KeyPair();
        String p256dh = WebPushCrypto.encodeBase64Url(WebPushCrypto.encodeUncompressedPublicKey((ECPublicKey) kp.getPublic()));
        byte[] auth = new byte[16];
        new SecureRandom().nextBytes(auth);

        mockMvc.perform(put("/api/v1/push-subscriptions")
                        .cookie(session, xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"endpoint": "https://fcm.googleapis.com/fcm/send/nokeys-%s", "p256dh": "%s", "auth": "%s"}
                                """.formatted(UUID.randomUUID(), p256dh, WebPushCrypto.encodeBase64Url(auth))))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/v1/habits")
                        .cookie(session, xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Stretch", "source": "MANUAL", "scheduledDays": [1, 2, 3, 4, 5, 6, 7]}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/internal/daily-reminder"))
                .andExpect(status().isNoContent());

        verifyNoInteractions(webPushTransport);
    }
}
