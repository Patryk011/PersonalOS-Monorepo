package com.personalos.user.service;

import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.security.SessionManager;
import com.personalos.user.dto.ChangePasswordRequest;
import com.personalos.user.dto.NotificationPreferences;
import com.personalos.user.dto.NotificationRecipient;
import com.personalos.user.dto.UpdateNotificationPreferencesRequest;
import com.personalos.user.dto.UpdateProfileRequest;
import com.personalos.user.dto.UpdateSettingsRequest;
import com.personalos.user.dto.UserProfileResponse;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.AppModule;
import com.personalos.user.model.UserAccount;
import com.personalos.user.model.UserSettings;
import com.personalos.user.repository.UserAccountRepository;
import com.personalos.user.repository.UserSettingsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccountServiceImpl implements AccountService {

    private final UserAccountRepository userAccountRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessionManager sessionManager;
    private final Clock clock;

    @Override
    public UserProfileResponse getProfile(UUID userId) {
        UserAccount user = requireUser(userId);
        return toProfileResponse(user);
    }

    @Override
    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        UserAccount user = requireUser(userId);

        if (request.name() != null) {
            String trimmedName = request.name().trim();
            if (trimmedName.isEmpty()) {
                throw new InvalidRequestException(
                        "VALIDATION_ERROR",
                        "One or more fields failed validation",
                        List.of(new ValidationFieldError("name", "NOT_BLANK", "Name cannot be blank"))
                );
            }
            user.setName(trimmedName);
        }

        if (request.email() != null) {
            String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
            if (!normalizedEmail.equalsIgnoreCase(user.getEmail())
                    && userAccountRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, userId)) {
                throw new ConflictException(
                        "EMAIL_ALREADY_REGISTERED",
                        "An account with this email already exists"
                );
            }
            user.setEmail(normalizedEmail);
        }

        if (request.onboardingCompleted() != null) {
            user.setOnboardingCompleted(request.onboardingCompleted());
        }

        user.setUpdatedAt(clock.instant());
        userAccountRepository.save(user);
        return toProfileResponse(user);
    }

    @Override
    public UserSettingsResponse getSettings(UUID userId) {
        UserSettings settings = requireSettings(userId);
        return toSettingsResponse(settings);
    }

    @Override
    @Transactional
    public UserSettingsResponse updateSettings(UUID userId, UpdateSettingsRequest request) {
        UserSettings settings = requireSettings(userId);

        if (request.timezone() != null) {
            String tz = request.timezone().trim();
            validateTimezone(tz);
            settings.setTimezone(tz);
        }
        if (request.focusWorkSeconds() != null) {
            settings.setFocusWorkSeconds(request.focusWorkSeconds());
        }
        if (request.focusBreakSeconds() != null) {
            settings.setFocusBreakSeconds(request.focusBreakSeconds());
        }
        if (request.meditationDurationSeconds() != null) {
            settings.setMeditationDurationSeconds(request.meditationDurationSeconds());
        }
        if (request.weekStartsOn() != null) {
            settings.setWeekStartsOn(request.weekStartsOn());
        }
        if (request.currency() != null) {
            settings.setCurrency(request.currency());
        }
        if (request.theme() != null) {
            settings.setTheme(request.theme());
        }
        if (request.enabledModules() != null) {
            Set<AppModule> next = EnumSet.noneOf(AppModule.class);
            next.addAll(request.enabledModules());
            settings.getEnabledModules().clear();
            settings.getEnabledModules().addAll(next);
        }
        if (request.dayStartTime() != null) {
            settings.setDayStartTime(request.dayStartTime());
        }
        if (request.dayEndTime() != null) {
            settings.setDayEndTime(request.dayEndTime());
        }
        if (request.notifications() != null) {
            UpdateNotificationPreferencesRequest notif = request.notifications();
            if (notif.focusSessionEnds() != null) {
                settings.setNotifyFocusSessionEnds(notif.focusSessionEnds());
            }
            if (notif.breakEnds() != null) {
                settings.setNotifyBreakEnds(notif.breakEnds());
            }
            if (notif.meditationTime() != null) {
                settings.setNotifyMeditationTime(notif.meditationTime());
            }
            if (notif.paymentDue() != null) {
                settings.setNotifyPaymentDue(notif.paymentDue());
            }
            if (notif.weeklyReviewReady() != null) {
                settings.setNotifyWeeklyReviewReady(notif.weeklyReviewReady());
            }
        }

        settings.setUpdatedAt(clock.instant());
        userSettingsRepository.save(settings);
        return toSettingsResponse(settings);
    }

    @Override
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        UserAccount user = requireUser(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new InvalidRequestException(
                    "INVALID_CURRENT_PASSWORD",
                    "Current password is incorrect",
                    List.of(new ValidationFieldError(
                            "currentPassword",
                            "INVALID_CURRENT_PASSWORD",
                            "Current password is incorrect"
                    ))
            );
        }

        Instant now = clock.instant();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setUpdatedAt(now);
        userAccountRepository.save(user);

        log.atInfo()
                .addKeyValue("userId", userId.toString())
                .addKeyValue("step", "password_changed")
                .log("User password updated");
    }

    @Override
    @Transactional
    public void deleteAccount(UUID userId) {
        UserAccount user = requireUser(userId);
        sessionManager.invalidateAllUserSessions(userId);
        userAccountRepository.delete(user);

        log.atInfo()
                .addKeyValue("userId", userId.toString())
                .addKeyValue("step", "account_deleted")
                .log("User account deleted");
    }

    @Override
    public List<NotificationRecipient> listNotificationRecipients() {
        List<UserSettings> settingsList = userSettingsRepository.findAllWithEmailNotificationsEnabled();
        if (settingsList.isEmpty()) {
            return List.of();
        }
        List<UUID> userIds = settingsList.stream().map(UserSettings::getUserId).toList();
        Map<UUID, UserAccount> usersById = userAccountRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(UserAccount::getId, u -> u));

        return settingsList.stream()
                .filter(s -> usersById.containsKey(s.getUserId()))
                .map(s -> {
                    UserAccount user = usersById.get(s.getUserId());
                    return new NotificationRecipient(
                            user.getId(),
                            user.getName(),
                            user.getEmail(),
                            toSettingsResponse(s)
                    );
                })
                .toList();
    }

    private UserAccount requireUser(UUID userId) {
        return userAccountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "User account not found"));
    }

    private UserSettings requireSettings(UUID userId) {
        return userSettingsRepository.findWithModulesByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("SETTINGS_NOT_FOUND", "User settings not found"));
    }

    private void validateTimezone(String timezone) {
        try {
            ZoneId.of(timezone);
        } catch (DateTimeException ex) {
            throw new InvalidRequestException(
                    "VALIDATION_ERROR",
                    "One or more fields failed validation",
                    List.of(new ValidationFieldError("timezone", "INVALID_TIMEZONE", "Unknown IANA time zone"))
            );
        }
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

    private UserSettingsResponse toSettingsResponse(UserSettings settings) {
        List<AppModule> orderedModules = Arrays.stream(AppModule.values())
                .filter(settings.getEnabledModules()::contains)
                .toList();
        return new UserSettingsResponse(
                settings.getTimezone(),
                settings.getFocusWorkSeconds(),
                settings.getFocusBreakSeconds(),
                settings.getMeditationDurationSeconds(),
                settings.getWeekStartsOn(),
                settings.getCurrency(),
                settings.getTheme(),
                orderedModules,
                settings.getDayStartTime(),
                settings.getDayEndTime(),
                new NotificationPreferences(
                        settings.isNotifyFocusSessionEnds(),
                        settings.isNotifyBreakEnds(),
                        settings.isNotifyMeditationTime(),
                        settings.isNotifyPaymentDue(),
                        settings.isNotifyWeeklyReviewReady()
                )
        );
    }
}
