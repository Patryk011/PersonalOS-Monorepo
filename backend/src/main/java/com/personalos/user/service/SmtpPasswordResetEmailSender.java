package com.personalos.user.service;

import com.personalos.common.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class SmtpPasswordResetEmailSender implements PasswordResetEmailSender {

    private final JavaMailSender mailSender;
    private final AppProperties appProperties;

    @Override
    public void sendPasswordResetEmail(
            String recipientEmail,
            String recipientName,
            String rawToken,
            Instant expiresAt
    ) {
        String resetUrl = UriComponentsBuilder.fromUriString(appProperties.mail().frontendBaseUrl())
                .path("/reset-password")
                .queryParam("token", rawToken)
                .build()
                .toUriString();

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(appProperties.mail().from());
        message.setTo(recipientEmail);
        message.setSubject("Reset your Personal OS password");
        message.setText("""
                Hi %s,

                We received a request to reset your Personal OS password.
                Open this link within %d minutes to choose a new password:

                %s

                If you did not request this, you can safely ignore this email.
                """.formatted(
                recipientName,
                appProperties.security().passwordResetTokenTtlMinutes(),
                resetUrl
        ));

        mailSender.send(message);
        log.atInfo()
                .addKeyValue("step", "password_reset_email_sent")
                .addKeyValue("expiresAt", expiresAt.toString())
                .log("Password reset email dispatched");
    }
}
