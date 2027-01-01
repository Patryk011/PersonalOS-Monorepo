package com.personalos.security;

import com.personalos.common.config.AppProperties;
import com.personalos.common.exception.RateLimitExceededException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("LoginRateLimiter")
class LoginRateLimiterTest {

    private static AppProperties testProperties(int maxAttempts, int windowMinutes) {
        return new AppProperties(
                new AppProperties.CorsProperties(List.of("http://localhost:3000")),
                new AppProperties.SecurityProperties(false, true, maxAttempts, windowMinutes, 300, 60, 60),
                new AppProperties.MailProperties("no-reply@personalos.local", "http://localhost:3000"),
                new AppProperties.AudioProperties("", "", "", ""),
                new AppProperties.MobileProperties("1.0.0")
        );
    }

    private static Clock mutableClock(AtomicReference<Instant> current) {
        return new Clock() {
            @Override
            public ZoneId getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(ZoneId zone) {
                return this;
            }

            @Override
            public Instant instant() {
                return current.get();
            }
        };
    }

    @Test
    @DisplayName("Should block after max failed attempts and allow again after window expires")
    void shouldEnforceWindowAndRecoverAfterExpiry() {
        AtomicReference<Instant> current = new AtomicReference<>(Instant.parse("2027-01-13T10:00:00Z"));
        LoginRateLimiter limiter = new LoginRateLimiter(mutableClock(current), testProperties(3, 15));
        String key = "alex@example.com|127.0.0.1";

        limiter.recordFailure(key);
        limiter.recordFailure(key);
        assertThatNoException().isThrownBy(() -> limiter.checkAllowed(key));

        limiter.recordFailure(key);
        assertThatThrownBy(() -> limiter.checkAllowed(key))
                .isInstanceOf(RateLimitExceededException.class)
                .hasMessageContaining("Too many failed sign-in attempts");

        current.set(Instant.parse("2027-01-13T10:15:01Z"));
        assertThatNoException().isThrownBy(() -> limiter.checkAllowed(key));
        assertThat(limiter.activeKeyCount()).isZero();
    }

    @Test
    @DisplayName("Should evict expired entries for unrelated random emails during periodic sweep")
    void shouldEvictExpiredEntriesForUnrelatedKeys() {
        AtomicReference<Instant> current = new AtomicReference<>(Instant.parse("2027-01-13T10:00:00Z"));
        LoginRateLimiter limiter = new LoginRateLimiter(mutableClock(current), testProperties(10, 15));

        for (int i = 0; i < 50; i++) {
            limiter.recordFailure("random-" + i + "@example.com|203.0.113.1");
        }
        assertThat(limiter.activeKeyCount()).isEqualTo(50);

        // Move past the 15-minute window and trigger an unrelated lookup -> all 50 stale keys vanish
        current.set(Instant.parse("2027-01-13T10:15:01Z"));
        assertThatNoException().isThrownBy(() -> limiter.checkAllowed("another@example.com|198.51.100.2"));
        assertThat(limiter.activeKeyCount()).isZero();
    }
}
