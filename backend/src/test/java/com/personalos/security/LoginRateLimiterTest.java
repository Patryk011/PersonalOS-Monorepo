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

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("LoginRateLimiter")
class LoginRateLimiterTest {

    @Test
    @DisplayName("Should block after max failed attempts and allow again after window expires")
    void shouldEnforceWindowAndRecoverAfterExpiry() {
        AtomicReference<Instant> current = new AtomicReference<>(Instant.parse("2027-01-13T10:00:00Z"));
        Clock mutableClock = new Clock() {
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

        AppProperties properties = new AppProperties(
                new AppProperties.CorsProperties(List.of("http://localhost:3000")),
                new AppProperties.SecurityProperties(false, true, 3, 15, 60),
                new AppProperties.MailProperties("no-reply@personalos.local", "http://localhost:3000"),
                new AppProperties.AudioProperties("", "", "", ""),
                new AppProperties.PushProperties("", "", ""),
                new AppProperties.MobileProperties("1.0.0")
        );
        LoginRateLimiter limiter = new LoginRateLimiter(mutableClock, properties);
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
    }
}
