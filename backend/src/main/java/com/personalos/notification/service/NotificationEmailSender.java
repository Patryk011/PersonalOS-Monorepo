package com.personalos.notification.service;

import com.personalos.meditation.model.MeditationTimeOfDay;

import java.time.LocalDate;

public interface NotificationEmailSender {

    void sendMeditationReminder(String recipientEmail, String recipientName, MeditationTimeOfDay timeOfDay);

    void sendPaymentDueReminder(String recipientEmail, String recipientName, String paymentTitle, LocalDate dueDate);

    void sendWeeklyReviewReadyReminder(String recipientEmail, String recipientName, LocalDate weekStart, LocalDate weekEnd);
}
