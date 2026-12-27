package com.personalos.user.service;

import com.personalos.common.config.AppProperties;
import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.ForbiddenException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.UnauthorizedException;
import com.personalos.security.LoginRateLimiter;
import com.personalos.security.SessionManager;
import com.personalos.user.dto.ConfirmPasswordResetRequest;
import com.personalos.user.dto.LoginRequest;
import com.personalos.user.dto.PasswordResetRequest;
import com.personalos.user.dto.RegisterRequest;
import com.personalos.user.dto.UserProfileResponse;
import com.personalos.user.model.PasswordResetToken;
import com.personalos.user.model.UserAccount;
import com.personalos.user.model.UserSettings;
import com.personalos.user.repository.PasswordResetTokenRepository;
import com.personalos.user.repository.UserAccountRepository;
import com.personalos.user.repository.UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.MailException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthServiceImpl implements AuthService {

    private static final int RESET_TOKEN_BYTES = 32;
    // Valid BCrypt hash used to equalize timing when email does not exist
    private static final String DUMMY_BCRYPT_HASH =
            "$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

    private final SecureRandom secureRandom = new SecureRandom();

    private final UserAccountRepository userAccountRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final LoginRateLimiter loginRateLimiter;
    private final SessionManager sessionManager;
    private final PasswordResetEmailSender passwordResetEmailSender;
    private final AppProperties appProperties;
    private final Clock clock;

    @Override
    @Transactional
    public UserProfileResponse register(RegisterRequest request) {
        if (!appProperties.security().registrationEnabled()) {
            throw new ForbiddenException(
                    "REGISTRATION_CLOSED",
                    "Registration is currently closed"
            );
        }

        String normalizedEmail = normalizeEmail(request.email());
        if (userAccountRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException(
                    "EMAIL_ALREADY_REGISTERED",
                    "An account with this email already exists"
            );
        }

        Instant now = clock.instant();
        UUID userId = UUID.randomUUID();
        String passwordHash = passwordEncoder.encode(request.password());

        UserAccount user = new UserAccount(
                userId,
                request.name().trim(),
                normalizedEmail,
                passwordHash,
                now
        );
        userAccountRepository.save(user);
        userSettingsRepository.save(UserSettings.defaultsFor(userId, now));

        log.atInfo()
                .addKeyValue("userId", userId.toString())
                .addKeyValue("step", "user_registered")
                .log("User registered");

        return toProfileResponse(user);
    }

    @Override
    public UserProfileResponse authenticate(LoginRequest request, String clientIp) {
        String normalizedEmail = normalizeEmail(request.email());
        String rateLimitKey = normalizedEmail + "|" + clientIp;
        loginRateLimiter.checkAllowed(rateLimitKey);

        Optional<UserAccount> candidate = userAccountRepository.findByEmailIgnoreCase(normalizedEmail);
        String targetHash = candidate.map(UserAccount::getPasswordHash).orElse(DUMMY_BCRYPT_HASH);
        boolean passwordMatches = passwordEncoder.matches(request.password(), targetHash);

        if (candidate.isEmpty() || !passwordMatches) {
            loginRateLimiter.recordFailure(rateLimitKey);
            log.atWarn()
                    .addKeyValue("step", "login_failed")
                    .addKeyValue("clientIp", clientIp)
                    .log("Failed login attempt");
            throw new UnauthorizedException(
                    "INVALID_CREDENTIALS",
                    "The email and password do not match. Check both and try again."
            );
        }

        loginRateLimiter.clear(rateLimitKey);
        UserAccount user = candidate.get();
        log.atInfo()
                .addKeyValue("userId", user.getId().toString())
                .addKeyValue("step", "login_succeeded")
                .log("User authenticated");

        return toProfileResponse(user);
    }

    @Override
    @Transactional
    public void requestPasswordReset(PasswordResetRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        Optional<UserAccount> maybeUser = userAccountRepository.findByEmailIgnoreCase(normalizedEmail);
        if (maybeUser.isEmpty()) {
            return;
        }

        UserAccount user = maybeUser.get();
        Instant now = clock.instant();
        Instant expiresAt = now.plus(Duration.ofMinutes(appProperties.security().passwordResetTokenTtlMinutes()));

        passwordResetTokenRepository.invalidateActiveTokensForUser(user.getId(), now);

        String rawToken = generateRawToken();
        String tokenHash = sha256Hex(rawToken);
        PasswordResetToken entity = new PasswordResetToken(
                UUID.randomUUID(),
                user.getId(),
                tokenHash,
                expiresAt,
                now
        );
        passwordResetTokenRepository.save(entity);

        try {
            passwordResetEmailSender.sendPasswordResetEmail(user.getEmail(), user.getName(), rawToken, expiresAt);
            log.atInfo()
                    .addKeyValue("userId", user.getId().toString())
                    .addKeyValue("step", "password_reset_requested")
                    .log("Password reset token issued");
        } catch (MailException ex) {
            log.atWarn()
                    .addKeyValue("userId", user.getId().toString())
                    .addKeyValue("step", "password_reset_email_failed")
                    .addKeyValue("errorType", ex.getClass().getSimpleName())
                    .log("Password reset email delivery failed");
        }
    }

    @Override
    @Transactional
    public void confirmPasswordReset(ConfirmPasswordResetRequest request) {
        String tokenHash = sha256Hex(request.token().trim());
        Instant now = clock.instant();

        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .filter(t -> !t.isUsed() && !t.isExpiredAt(now))
                .orElseThrow(() -> new InvalidRequestException(
                        "INVALID_RESET_TOKEN",
                        "This password reset link is invalid or has expired."
                ));

        UserAccount user = userAccountRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new InvalidRequestException(
                        "INVALID_RESET_TOKEN",
                        "This password reset link is invalid or has expired."
                ));

        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setUpdatedAt(now);
        resetToken.setUsedAt(now);
        userAccountRepository.save(user);
        passwordResetTokenRepository.save(resetToken);

        sessionManager.invalidateAllUserSessions(user.getId());

        log.atInfo()
                .addKeyValue("userId", user.getId().toString())
                .addKeyValue("step", "password_reset_confirmed")
                .log("Password reset completed and active sessions revoked");
    }

    private String generateRawToken() {
        byte[] bytes = new byte[RESET_TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private UserProfileResponse toProfileResponse(UserAccount user) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.isOnboardingCompleted(),
                user.getCreatedAt()
        );
    }
}
