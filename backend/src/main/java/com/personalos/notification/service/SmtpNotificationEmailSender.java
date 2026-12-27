package com.personalos.notification.service;

import com.personalos.common.config.AppProperties;
import com.personalos.meditation.model.MeditationTimeOfDay;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class SmtpNotificationEmailSender implements NotificationEmailSender {

    private final JavaMailSender mailSender;
    private final AppProperties appProperties;

    @Override
    public void sendMeditationReminder(String recipientEmail, String recipientName, MeditationTimeOfDay timeOfDay) {
        String label = timeOfDay == MeditationTimeOfDay.MORNING ? "Morning" : "Evening";
        String url = buildUrl("/meditation");
        send(
                recipientEmail,
                label + " meditation reminder",
                """
                Hi %s,

                It is time for your %s meditation session.

                Open Personal OS:
                %s
                """.formatted(recipientName, label.toLowerCase(), url)
        );
    }

    @Override
    public void sendPaymentDueReminder(String recipientEmail, String recipientName, String paymentTitle, LocalDate dueDate) {
        String url = buildUrl("/finance");
        send(
                recipientEmail,
                "Upcoming payment due on " + dueDate,
                """
                Hi %s,

                You have a planned payment due in 2 days (%s): %s.

                Review and confirm it in Personal OS:
                %s
                """.formatted(recipientName, dueDate, paymentTitle, url)
        );
    }

    @Override
    public void sendWeeklyReviewReadyReminder(
            String recipientEmail,
            String recipientName,
            LocalDate weekStart,
            LocalDate weekEnd
    ) {
        String url = buildUrl("/weekly-review");
        send(
                recipientEmail,
                "Your weekly review is ready",
                """
                Hi %s,

                Your weekly review for %s to %s is ready.
                Take a few minutes to review the week and pick up to three priorities for next week:

                %s
                """.formatted(recipientName, weekStart, weekEnd, url)
        );
    }

    private String buildUrl(String path) {
        return UriComponentsBuilder.fromUriString(appProperties.mail().frontendBaseUrl())
                .path(path)
                .build()
                .toUriString();
    }

    private void send(String recipientEmail, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(appProperties.mail().from());
        message.setTo(recipientEmail);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }
}
