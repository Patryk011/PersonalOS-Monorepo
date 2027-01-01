package com.personalos.notification.service;

import com.personalos.common.model.PlannedPaymentStatus;
import com.personalos.finance.dto.PlannedPaymentResponse;
import com.personalos.finance.model.TransactionType;
import com.personalos.finance.service.FinanceService;
import com.personalos.habit.service.HabitService;
import com.personalos.notification.dto.PushPayload;
import com.personalos.notification.model.NotificationType;
import com.personalos.notification.model.PushSubscriptionEntity;
import com.personalos.notification.repository.PushSubscriptionRepository;
import com.personalos.review.dto.WeeklyReviewResponse;
import com.personalos.review.service.WeeklyReviewService;
import com.personalos.user.dto.NotificationPreferences;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.AppModule;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DailyReminderService {

    private static final int PAYMENT_LEAD_DAYS = 2;
    private static final int MAX_HABIT_NAMES_LENGTH = 160;

    private final VapidKeyHolder vapidKeyHolder;
    private final PushSubscriptionRepository subscriptionRepository;
    private final AccountService accountService;
    private final HabitService habitService;
    private final FinanceService financeService;
    private final WeeklyReviewService weeklyReviewService;
    private final NotificationDeliveryClaimer deliveryClaimer;
    private final WebPushTransport webPushTransport;
    private final JsonMapper jsonMapper;
    private final Clock clock;

    public void dispatchDailyReminders() {
        dispatchDailyReminders(clock.instant());
    }

    public void dispatchDailyReminders(Instant now) {
        if (!vapidKeyHolder.isConfigured()) {
            return;
        }

        List<PushSubscriptionEntity> allSubscriptions = subscriptionRepository.findAll();
        if (allSubscriptions.isEmpty()) {
            return;
        }

        Map<UUID, List<PushSubscriptionEntity>> subscriptionsByUser = new LinkedHashMap<>();
        for (PushSubscriptionEntity sub : allSubscriptions) {
            subscriptionsByUser.computeIfAbsent(sub.getUserId(), ignored -> new ArrayList<>()).add(sub);
        }

        for (Map.Entry<UUID, List<PushSubscriptionEntity>> entry : subscriptionsByUser.entrySet()) {
            UUID userId = entry.getKey();
            try {
                dispatchForUser(userId, entry.getValue(), now);
            } catch (RuntimeException ex) {
                log.atWarn()
                        .addKeyValue("userId", userId.toString())
                        .addKeyValue("step", "daily_reminder_user_failed")
                        .log("Failed to dispatch daily reminder for user", ex);
            }
        }
    }

    private void dispatchForUser(UUID userId, List<PushSubscriptionEntity> subscriptions, Instant now) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        ZoneId zone = ZoneId.of(settings.timezone());
        LocalDate localDate = now.atZone(zone).toLocalDate();

        PushPayload payload = buildPayloadForUser(userId, settings, localDate);
        if (payload == null) {
            return;
        }

        if (!deliveryClaimer.tryClaim(userId, NotificationType.DAILY_REMINDER, localDate.toString(), now)) {
            return;
        }

        byte[] plaintext = jsonMapper.writeValueAsString(payload).getBytes(StandardCharsets.UTF_8);

        for (PushSubscriptionEntity sub : subscriptions) {
            sendToSubscription(sub, plaintext, now);
        }
    }

    private PushPayload buildPayloadForUser(UUID userId, UserSettingsResponse settings, LocalDate localDate) {
        List<String> pendingHabits = habitService.listPendingHabitNamesForDate(userId, localDate);
        NotificationPreferences prefs = settings.notifications();

        int dueBillCount = 0;
        if (prefs.paymentDue() && settings.enabledModules().contains(AppModule.FINANCE)) {
            LocalDate targetDueDate = localDate.plusDays(PAYMENT_LEAD_DAYS);
            List<PlannedPaymentResponse> payments = financeService.listPlannedPaymentsInRange(
                    userId, targetDueDate, targetDueDate
            );
            for (PlannedPaymentResponse payment : payments) {
                if (payment.sourceType() == TransactionType.EXPENSE
                        && payment.status() == PlannedPaymentStatus.PLANNED) {
                    dueBillCount++;
                }
            }
        }

        boolean reviewDue = false;
        if (prefs.weeklyReviewReady()) {
            DayOfWeek lastDayOfWeek = settings.weekStartsOn() == WeekStartDay.SUNDAY
                    ? DayOfWeek.SATURDAY
                    : DayOfWeek.SUNDAY;
            if (localDate.getDayOfWeek() == lastDayOfWeek) {
                WeeklyReviewResponse review = weeklyReviewService.getReview(userId, localDate.minusDays(6));
                reviewDue = review.completedAt() == null;
            }
        }

        if (pendingHabits.isEmpty() && dueBillCount == 0 && !reviewDue) {
            return null;
        }

        return composePayload(pendingHabits, dueBillCount, reviewDue);
    }

    public static PushPayload composePayload(List<String> pendingHabits, int dueBillCount, boolean reviewDue) {
        if (!pendingHabits.isEmpty()) {
            String title = pendingHabits.size() == 1
                    ? "1 habit left today"
                    : pendingHabits.size() + " habits left today";
            List<String> bodyParts = new ArrayList<>();
            bodyParts.add(formatHabitNames(pendingHabits));
            if (dueBillCount == 1) {
                bodyParts.add("1 bill due in 2 days");
            } else if (dueBillCount > 1) {
                bodyParts.add(dueBillCount + " bills due in 2 days");
            }
            if (reviewDue) {
                bodyParts.add("Weekly review is ready");
            }
            return new PushPayload(title, String.join(" · ", bodyParts), "/habits");
        }

        if (reviewDue && dueBillCount > 0) {
            String body = dueBillCount == 1
                    ? "Wrap up your week. 1 bill due in 2 days."
                    : "Wrap up your week. " + dueBillCount + " bills due in 2 days.";
            return new PushPayload("Weekly review is ready", body, "/review");
        }

        if (reviewDue) {
            return new PushPayload("Weekly review is ready", "Take a few minutes to wrap up your week.", "/review");
        }

        String title = dueBillCount == 1 ? "Bill due in 2 days" : dueBillCount + " bills due in 2 days";
        return new PushPayload(title, "Open Finance to review upcoming payments.", "/finance");
    }

    private static String formatHabitNames(List<String> names) {
        String joined = String.join(", ", names);
        if (joined.length() <= MAX_HABIT_NAMES_LENGTH) {
            return joined;
        }
        return joined.substring(0, MAX_HABIT_NAMES_LENGTH - 3).trim() + "...";
    }

    private void sendToSubscription(PushSubscriptionEntity sub, byte[] plaintext, Instant now) {
        try {
            URI endpoint = PushEndpointValidator.validateAndParse(sub.getEndpoint());
            byte[] encrypted = WebPushCrypto.encryptAes128Gcm(plaintext, sub.getP256dh(), sub.getAuth());
            String authHeader = WebPushCrypto.buildVapidAuthorizationHeader(
                    endpoint,
                    vapidKeyHolder.subject(),
                    vapidKeyHolder.publicKeyBase64Url(),
                    vapidKeyHolder.privateKey(),
                    now
            );
            int status = webPushTransport.send(endpoint, authHeader, encrypted);
            if (status == 404 || status == 410) {
                subscriptionRepository.deleteById(sub.getId());
                log.atInfo()
                        .addKeyValue("userId", sub.getUserId().toString())
                        .addKeyValue("subscriptionId", sub.getId().toString())
                        .addKeyValue("httpStatus", status)
                        .log("Removed expired push subscription");
            } else if (status < 200 || status >= 300) {
                log.atWarn()
                        .addKeyValue("userId", sub.getUserId().toString())
                        .addKeyValue("subscriptionId", sub.getId().toString())
                        .addKeyValue("httpStatus", status)
                        .log("Push service rejected daily reminder");
            }
        } catch (RuntimeException ex) {
            log.atWarn()
                    .addKeyValue("userId", sub.getUserId().toString())
                    .addKeyValue("subscriptionId", sub.getId().toString())
                    .log("Failed to send push notification to subscription", ex);
        }
    }
}
