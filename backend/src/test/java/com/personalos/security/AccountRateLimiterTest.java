package com.personalos.security;

import com.personalos.common.config.AppProperties;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.OptionalLong;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("AccountRateLimiter")
class AccountRateLimiterTest {

    private static AppProperties testProperties(int maxRequests, int windowSeconds) {
        return new AppProperties(
                new AppProperties.CorsProperties(List.of("http://localhost:3000")),
                new AppProperties.SecurityProperties(false, true, 10, 15, maxRequests, windowSeconds, 60),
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
    @DisplayName("Should reject 301st request within a minute, isolate other accounts, and recover after window expires")
    void shouldEnforce300PerMinuteLimitPerAccount() {
        AtomicReference<Instant> current = new AtomicReference<>(Instant.parse("2027-01-13T10:00:00Z"));
        AccountRateLimiter limiter = new AccountRateLimiter(mutableClock(current), testProperties(300, 60));

        UUID alice = UUID.randomUUID();
        UUID bob = UUID.randomUUID();

        for (int i = 0; i < 300; i++) {
            assertThat(limiter.tryConsume(alice)).isEmpty();
        }

        OptionalLong blocked = limiter.tryConsume(alice);
        assertThat(blocked).isPresent();
        assertThat(blocked.getAsLong()).isBetween(1L, 60L);

        // Second account is unaffected
        assertThat(limiter.tryConsume(bob)).isEmpty();

        // After window expires, alice can send requests again
        current.set(Instant.parse("2027-01-13T10:01:01Z"));
        assertThat(limiter.tryConsume(alice)).isEmpty();
    }

    @Test
    @DisplayName("Should evict expired account entries from memory on sweep")
    void shouldEvictExpiredEntriesAfterWindow() {
        AtomicReference<Instant> current = new AtomicReference<>(Instant.parse("2027-01-13T10:00:00Z"));
        AccountRateLimiter limiter = new AccountRateLimiter(mutableClock(current), testProperties(300, 60));

        for (int i = 0; i < 40; i++) {
            assertThat(limiter.tryConsume(UUID.randomUUID())).isEmpty();
        }
        assertThat(limiter.activeKeyCount()).isEqualTo(40);

        // Advance past window and make 1 request for a new account -> 40 old entries evicted, only the new one remains
        current.set(Instant.parse("2027-01-13T10:01:01Z"));
        UUID freshUser = UUID.randomUUID();
        assertThat(limiter.tryConsume(freshUser)).isEmpty();
        assertThat(limiter.activeKeyCount()).isEqualTo(1);
    }
}
