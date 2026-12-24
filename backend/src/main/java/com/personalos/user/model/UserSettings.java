package com.personalos.user.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.EnumSet;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "user_settings")
@Getter
@Setter
@NoArgsConstructor
public class UserSettings {

    public static final String DEFAULT_TIMEZONE = "Europe/Warsaw";
    public static final int DEFAULT_FOCUS_WORK_SECONDS = 3000;
    public static final int DEFAULT_FOCUS_BREAK_SECONDS = 600;
    public static final int DEFAULT_MEDITATION_DURATION_SECONDS = 1200;
    public static final String DEFAULT_CURRENCY = "PLN";
    public static final String DEFAULT_DAY_START_TIME = "07:00";
    public static final String DEFAULT_DAY_END_TIME = "22:30";

    @Id
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "timezone", nullable = false, length = 64)
    private String timezone;

    @Column(name = "focus_work_seconds", nullable = false)
    private int focusWorkSeconds;

    @Column(name = "focus_break_seconds", nullable = false)
    private int focusBreakSeconds;

    @Column(name = "meditation_duration_seconds", nullable = false)
    private int meditationDurationSeconds;

    @Enumerated(EnumType.STRING)
    @Column(name = "week_starts_on", nullable = false, length = 16)
    private WeekStartDay weekStartsOn;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Enumerated(EnumType.STRING)
    @Column(name = "theme", nullable = false, length = 16)
    private ThemeMode theme;

    @Column(name = "day_start_time", nullable = false, length = 5)
    private String dayStartTime;

    @Column(name = "day_end_time", nullable = false, length = 5)
    private String dayEndTime;

    @Column(name = "notify_focus_session_ends", nullable = false)
    private boolean notifyFocusSessionEnds;

    @Column(name = "notify_break_ends", nullable = false)
    private boolean notifyBreakEnds;

    @Column(name = "notify_meditation_time", nullable = false)
    private boolean notifyMeditationTime;

    @Column(name = "notify_payment_due", nullable = false)
    private boolean notifyPaymentDue;

    @Column(name = "notify_weekly_review_ready", nullable = false)
    private boolean notifyWeeklyReviewReady;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "user_enabled_modules", joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "module", nullable = false, length = 32)
    private Set<AppModule> enabledModules = EnumSet.allOf(AppModule.class);

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public static UserSettings defaultsFor(UUID userId, Instant now) {
        UserSettings settings = new UserSettings();
        settings.userId = Objects.requireNonNull(userId, "userId must not be null");
        settings.timezone = DEFAULT_TIMEZONE;
        settings.focusWorkSeconds = DEFAULT_FOCUS_WORK_SECONDS;
        settings.focusBreakSeconds = DEFAULT_FOCUS_BREAK_SECONDS;
        settings.meditationDurationSeconds = DEFAULT_MEDITATION_DURATION_SECONDS;
        settings.weekStartsOn = WeekStartDay.MONDAY;
        settings.currency = DEFAULT_CURRENCY;
        settings.theme = ThemeMode.SYSTEM;
        settings.dayStartTime = DEFAULT_DAY_START_TIME;
        settings.dayEndTime = DEFAULT_DAY_END_TIME;
        settings.notifyFocusSessionEnds = true;
        settings.notifyBreakEnds = true;
        settings.notifyMeditationTime = true;
        settings.notifyPaymentDue = true;
        settings.notifyWeeklyReviewReady = false;
        settings.enabledModules = EnumSet.allOf(AppModule.class);
        settings.updatedAt = Objects.requireNonNull(now, "now must not be null");
        return settings;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof UserSettings other)) {
            return false;
        }
        return userId != null && userId.equals(other.userId);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(userId);
    }

    @Override
    public String toString() {
        return "UserSettings{userId=" + userId + "}";
    }
}
