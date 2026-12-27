package com.personalos.notification;

import com.personalos.meditation.model.MeditationTimeOfDay;
import com.personalos.notification.model.NotificationType;
import com.personalos.notification.service.NotificationDeliveryClaimer;
import com.personalos.notification.service.NotificationDispatchService;
import com.personalos.notification.service.NotificationEmailSender;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Scheduled email notification dispatch and deduplication")
class NotificationDispatchIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";
    private static final ZoneId WARSAW = ZoneId.of("Europe/Warsaw");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private NotificationDispatchService dispatchService;

    @Autowired
    private NotificationDeliveryClaimer claimer;

    @MockitoBean
    private NotificationEmailSender emailSender;

    private record AuthSession(UUID userId, String email, Cookie session, Cookie xsrf) {}

    @BeforeEach
    void resetMocks() {
        reset(emailSender);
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
        UUID userId = UUID.fromString(jsonMapper.readTree(regResult.getResponse().getContentAsString()).path("id").asString());
        return new AuthSession(userId, email, session, xsrf);
    }

    @Test
    @DisplayName("Should dispatch meditation, paymentDue, and weeklyReviewReady emails in user timezone at most once and respect disabled modules")
    void shouldDispatchDueNotificationsWithDeduplicationAndModuleChecks() throws Exception {
        // 1. Alice (Europe/Warsaw, MONDAY start): all 3 notifications enabled
        AuthSession alice = registerUser("NotifAlice");
        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "timezone": "Europe/Warsaw",
                                  "weekStartsOn": "MONDAY",
                                  "notifications": {
                                    "meditationTime": true,
                                    "paymentDue": true,
                                    "weeklyReviewReady": true
                                  }
                                }
                                """))
                .andExpect(status().isOk());

        // 2. Bob (America/New_York, SUNDAY start): weeklyReviewReady enabled, MEDITATION & FINANCE disabled
        AuthSession bob = registerUser("NotifBob");
        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "timezone": "America/New_York",
                                  "weekStartsOn": "SUNDAY",
                                  "enabledModules": ["FOCUS"],
                                  "notifications": {
                                    "meditationTime": true,
                                    "paymentDue": true,
                                    "weeklyReviewReady": true
                                  }
                                }
                                """))
                .andExpect(status().isOk());

        // Create a recurring expense for Alice due on 2027-01-15 (day 15) and an income on day 15
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Electricity", "expectedAmountMinor": 21000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Bonus", "expectedAmountMinor": 50000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated());

        // Create a recurring expense for Bob too (should NEVER fire because FINANCE module is disabled)
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Bob Bill", "expectedAmountMinor": 10000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated());

        // --- Wed 2027-01-13 07:05 Warsaw -> Alice gets MORNING meditation + Electricity paymentDue (due 2027-01-15) ---
        Instant wedMorningWarsaw = LocalDate.of(2027, 1, 13).atTime(LocalTime.of(7, 5)).atZone(WARSAW).toInstant();
        dispatchService.dispatchDueNotifications(wedMorningWarsaw);

        verify(emailSender, times(1)).sendMeditationReminder(alice.email(), "NotifAlice", MeditationTimeOfDay.MORNING);
        verify(emailSender, times(1)).sendPaymentDueReminder(alice.email(), "NotifAlice", "Electricity", LocalDate.of(2027, 1, 15));
        verify(emailSender, never()).sendPaymentDueReminder(eq(alice.email()), any(), eq("Bonus"), any());
        verify(emailSender, never()).sendMeditationReminder(eq(bob.email()), any(), any());
        verify(emailSender, never()).sendPaymentDueReminder(eq(bob.email()), any(), any(), any());

        // Second dispatch at 07:10 -> idempotent, zero duplicate emails!
        dispatchService.dispatchDueNotifications(wedMorningWarsaw.plusSeconds(300));
        verify(emailSender, times(1)).sendMeditationReminder(alice.email(), "NotifAlice", MeditationTimeOfDay.MORNING);
        verify(emailSender, times(1)).sendPaymentDueReminder(alice.email(), "NotifAlice", "Electricity", LocalDate.of(2027, 1, 15));

        // Skip Alice's evening meditation on 2027-01-13 -> 21:35 dispatch must NOT send evening reminder!
        mockMvc.perform(post("/api/v1/meditation/sessions/log")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-13", "timeOfDay": "EVENING", "skipped": true}
                                """))
                .andExpect(status().isCreated());

        Instant wedEveningWarsaw = LocalDate.of(2027, 1, 13).atTime(LocalTime.of(21, 35)).atZone(WARSAW).toInstant();
        dispatchService.dispatchDueNotifications(wedEveningWarsaw);
        verify(emailSender, never()).sendMeditationReminder(alice.email(), "NotifAlice", MeditationTimeOfDay.EVENING);

        // --- Sat 2027-01-16 18:05 America/New_York -> Bob (weekStartsOn=SUNDAY) gets weeklyReviewReady; Alice does NOT ---
        Instant satEveningNy = LocalDate.of(2027, 1, 16)
                .atTime(LocalTime.of(18, 5))
                .atZone(ZoneId.of("America/New_York"))
                .toInstant();
        dispatchService.dispatchDueNotifications(satEveningNy);
        verify(emailSender, times(1)).sendWeeklyReviewReadyReminder(
                bob.email(), "NotifBob", LocalDate.of(2027, 1, 10), LocalDate.of(2027, 1, 16)
        );
        verify(emailSender, never()).sendWeeklyReviewReadyReminder(eq(alice.email()), any(), any(), any());

        // --- Sun 2027-01-17 18:05 Warsaw -> Alice (weekStartsOn=MONDAY) gets weeklyReviewReady; Bob does NOT ---
        Instant sunEveningWarsaw = LocalDate.of(2027, 1, 17).atTime(LocalTime.of(18, 5)).atZone(WARSAW).toInstant();
        dispatchService.dispatchDueNotifications(sunEveningWarsaw);
        verify(emailSender, times(1)).sendWeeklyReviewReadyReminder(
                alice.email(), "NotifAlice", LocalDate.of(2027, 1, 11), LocalDate.of(2027, 1, 17)
        );

        // Re-running on Sunday evening does not duplicate Alice's weekly review email
        dispatchService.dispatchDueNotifications(sunEveningWarsaw.plusSeconds(600));
        verify(emailSender, times(1)).sendWeeklyReviewReadyReminder(
                alice.email(), "NotifAlice", LocalDate.of(2027, 1, 11), LocalDate.of(2027, 1, 17)
        );

        // Direct claimer uniqueness check (simulates 2 instances racing for the same dedupe key)
        boolean firstClaim = claimer.tryClaim(alice.userId(), NotificationType.PAYMENT_DUE, "race-key-1", sunEveningWarsaw);
        boolean secondClaim = claimer.tryClaim(alice.userId(), NotificationType.PAYMENT_DUE, "race-key-1", sunEveningWarsaw);
        assertThat(firstClaim).isTrue();
        assertThat(secondClaim).isFalse();
    }
}
