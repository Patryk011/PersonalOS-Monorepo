package com.personalos.user.service;

import java.time.Instant;

public interface PasswordResetEmailSender {

    void sendPasswordResetEmail(String recipientEmail, String recipientName, String rawToken, Instant expiresAt);
}
