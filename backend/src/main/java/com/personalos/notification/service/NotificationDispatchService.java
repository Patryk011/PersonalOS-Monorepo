package com.personalos.notification.service;

import com.personalos.common.model.PlannedPaymentStatus;
import com.personalos.dashboard.dto.DashboardMeditationSlot;
import com.personalos.dashboard.dto.DashboardMeditationSummary;
import com.personalos.dashboard.dto.MeditationSlotStatus;
import com.personalos.finance.dto.PlannedPaymentResponse;
import com.personalos.finance.model.TransactionType;
import com.personalos.finance.service.FinanceService;
import com.personalos.meditation.model.MeditationTimeOfDay;
import com.personalos.meditation.service.MeditationService;
import com.personalos.notification.model.NotificationType;
import com.personalos.review.dto.WeeklyReviewResponse;
import com.personalos.review.service.WeeklyReviewService;
import com.personalos.user.dto.NotificationPreferences;
import com.personalos.user.dto.NotificationRecipient;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.AppModule;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationDispatchService {

    private static final LocalTime MORNING_MEDITATION_TIME = LocalTime.of(7, 0);
    private static final LocalTime MORNING_WINDOW_END = LocalTime.of(15, 0);
    private static final LocalTime EVENING_MEDITATION_TIME = LocalTime.of(21, 30);
    private static final LocalTime WEEKLY_REVIEW_TIME = LocalTime.of(18, 0);
    private static final int PAYMENT_LEAD_DAYS = 2;

    private final AccountService accountService;
    private final MeditationService meditationService;
    private final FinanceService financeService;
    private final WeeklyReviewService weeklyReviewService;
    private final NotificationDeliveryClaimer claimer;
    private final NotificationEmailSender emailSender;

    public int dispatchDueNotifications(Instant now) {
        int dispatched = 0;
        for (NotificationRecipient recipient : accountService.listNotificationRecipients()) {
            try {
                dispatched += dispatchForRecipient(recipient, now);
            } catch (RuntimeException ex) {
                log.atWarn()
                        .addKeyValue("userId", recipient.userId().toString())
                        .addKeyValue("step", "notification_dispatch_failed")
                        .log("Failed to process scheduled notifications for user", ex);
            }
        }
        return dispatched;
    }

    private int dispatchForRecipient(NotificationRecipient recipient, Instant now) {
        UserSettingsResponse settings = recipient.settings();
        NotificationPreferences prefs = settings.notifications();
        ZoneId zone = ZoneId.of(settings.timezone());
        ZonedDateTime localNow = now.atZone(zone);
        LocalDate localDate = localNow.toLocalDate();
        LocalTime localTime = localNow.toLocalTime();

        int sent = 0;
        if (prefs.meditationTime() && settings.enabledModules().contains(AppModule.MEDITATION)) {
            sent += dispatchMeditationReminders(recipient, localDate, localTime, now);
        }
        if (prefs.paymentDue() && settings.enabledModules().contains(AppModule.FINANCE)) {
            sent += dispatchPaymentDueReminders(recipient, localDate, now);
        }
        if (prefs.weeklyReviewReady()) {
            sent += dispatchWeeklyReviewReminder(recipient, settings.weekStartsOn(), localDate, localTime, now);
        }
        return sent;
    }

    private int dispatchMeditationReminders(
            NotificationRecipient recipient,
            LocalDate localDate,
            LocalTime localTime,
            Instant now
    ) {
        boolean inMorningWindow = !localTime.isBefore(MORNING_MEDITATION_TIME) && localTime.isBefore(MORNING_WINDOW_END);
        boolean inEveningWindow = !localTime.isBefore(EVENING_MEDITATION_TIME);
        if (!inMorningWindow && !inEveningWindow) {
            return 0;
        }

        DashboardMeditationSummary summary = meditationService.getDailySummary(recipient.userId(), localDate);
        int sent = 0;
        if (inMorningWindow && isPendingMeditationSlot(summary.morning())) {
            String key = localDate + ":MORNING";
            if (claimAndSend(recipient, NotificationType.MEDITATION_TIME, key, now,
                    () -> emailSender.sendMeditationReminder(recipient.email(), recipient.name(), MeditationTimeOfDay.MORNING))) {
                sent++;
            }
        }
        if (inEveningWindow && isPendingMeditationSlot(summary.evening())) {
            String key = localDate + ":EVENING";
            if (claimAndSend(recipient, NotificationType.MEDITATION_TIME, key, now,
                    () -> emailSender.sendMeditationReminder(recipient.email(), recipient.name(), MeditationTimeOfDay.EVENING))) {
                sent++;
            }
        }
        return sent;
    }

    private boolean isPendingMeditationSlot(DashboardMeditationSlot slot) {
        return slot.status() != MeditationSlotStatus.DONE && slot.status() != MeditationSlotStatus.SKIPPED;
    }

    private int dispatchPaymentDueReminders(NotificationRecipient recipient, LocalDate localDate, Instant now) {
        LocalDate targetDueDate = localDate.plusDays(PAYMENT_LEAD_DAYS);
        List<PlannedPaymentResponse> payments = financeService.listPlannedPaymentsInRange(
                recipient.userId(), targetDueDate, targetDueDate
        );

        int sent = 0;
        for (PlannedPaymentResponse payment : payments) {
            if (payment.sourceType() != TransactionType.EXPENSE || payment.status() != PlannedPaymentStatus.PLANNED) {
                continue;
            }
            String key = payment.id().toString();
            if (claimAndSend(recipient, NotificationType.PAYMENT_DUE, key, now,
                    () -> emailSender.sendPaymentDueReminder(
                            recipient.email(), recipient.name(), payment.title(), payment.dueDate()))) {
                sent++;
            }
        }
        return sent;
    }

    private int dispatchWeeklyReviewReminder(
            NotificationRecipient recipient,
            WeekStartDay weekStartsOn,
            LocalDate localDate,
            LocalTime localTime,
            Instant now
    ) {
        DayOfWeek targetDay = weekStartsOn == WeekStartDay.SUNDAY ? DayOfWeek.SATURDAY : DayOfWeek.SUNDAY;
        if (localDate.getDayOfWeek() != targetDay || localTime.isBefore(WEEKLY_REVIEW_TIME)) {
            return 0;
        }

        LocalDate weekStart = localDate.minusDays(6);
        WeeklyReviewResponse review = weeklyReviewService.getReview(recipient.userId(), weekStart);
        if (review.completedAt() != null) {
            return 0;
        }

        String key = weekStart.toString();
        return claimAndSend(recipient, NotificationType.WEEKLY_REVIEW_READY, key, now,
                () -> emailSender.sendWeeklyReviewReadyReminder(
                        recipient.email(), recipient.name(), weekStart, localDate)) ? 1 : 0;
    }

    private boolean claimAndSend(
            NotificationRecipient recipient,
            NotificationType type,
            String dedupeKey,
            Instant now,
            Runnable sendAction
    ) {
        if (!claimer.tryClaim(recipient.userId(), type, dedupeKey, now)) {
            return false;
        }
        try {
            sendAction.run();
            log.atInfo()
                    .addKeyValue("userId", recipient.userId().toString())
                    .addKeyValue("notificationType", type.name())
                    .addKeyValue("dedupeKey", dedupeKey)
                    .log("Scheduled notification email sent");
            return true;
        } catch (RuntimeException ex) {
            log.atWarn()
                    .addKeyValue("userId", recipient.userId().toString())
                    .addKeyValue("notificationType", type.name())
                    .addKeyValue("dedupeKey", dedupeKey)
                    .log("Failed to send scheduled notification email", ex);
            return false;
        }
    }
}
