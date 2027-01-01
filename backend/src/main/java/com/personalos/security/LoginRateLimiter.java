package com.personalos.security;

import com.personalos.common.config.AppProperties;
import com.personalos.common.exception.RateLimitExceededException;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

@Component
public class LoginRateLimiter {

    // shortcut: in-memory sliding window is sufficient while Cloud Run runs with max-instances=1.
    // Move to shared storage (e.g. Redis or PostgreSQL) before scaling horizontally.
    private final Clock clock;
    private final int maxAttempts;
    private final Duration window;
    private final ConcurrentHashMap<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();
    private final AtomicReference<Instant> lastSweepAt;

    public LoginRateLimiter(Clock clock, AppProperties appProperties) {
        this.clock = clock;
        this.maxAttempts = appProperties.security().loginRateLimitMaxAttempts();
        this.window = Duration.ofMinutes(appProperties.security().loginRateLimitWindowMinutes());
        this.lastSweepAt = new AtomicReference<>(clock.instant());
    }

    public void checkAllowed(String key) {
        Instant now = clock.instant();
        sweepIfDue(now);
        AtomicReference<Long> retryAfterRef = new AtomicReference<>();
        attempts.computeIfPresent(key, (ignored, bucket) -> {
            evictExpired(bucket, now);
            if (bucket.isEmpty()) {
                return null;
            }
            if (bucket.size() >= maxAttempts) {
                Instant oldest = bucket.peekFirst();
                long retryAfter = oldest != null
                        ? computeRetryAfterSeconds(now, oldest.plus(window))
                        : window.toSeconds();
                retryAfterRef.set(retryAfter);
            }
            return bucket;
        });
        Long retryAfter = retryAfterRef.get();
        if (retryAfter != null) {
            throw new RateLimitExceededException(
                    "Too many failed sign-in attempts. Try again later.",
                    retryAfter
            );
        }
    }

    public void recordFailure(String key) {
        Instant now = clock.instant();
        sweepIfDue(now);
        attempts.compute(key, (ignored, bucket) -> {
            Deque<Instant> target = bucket != null ? bucket : new ArrayDeque<>();
            evictExpired(target, now);
            target.addLast(now);
            return target;
        });
    }

    public void clear(String key) {
        attempts.remove(key);
    }

    int activeKeyCount() {
        return attempts.size();
    }

    private void sweepIfDue(Instant now) {
        Instant previous = lastSweepAt.get();
        if (now.isBefore(previous.plus(window))) {
            return;
        }
        if (!lastSweepAt.compareAndSet(previous, now)) {
            return;
        }
        for (String key : attempts.keySet()) {
            attempts.computeIfPresent(key, (ignored, bucket) -> {
                evictExpired(bucket, now);
                return bucket.isEmpty() ? null : bucket;
            });
        }
    }

    private void evictExpired(Deque<Instant> bucket, Instant now) {
        Instant cutoff = now.minus(window);
        while (!bucket.isEmpty() && !bucket.peekFirst().isAfter(cutoff)) {
            bucket.removeFirst();
        }
    }

    private static long computeRetryAfterSeconds(Instant now, Instant retryAt) {
        long millis = Duration.between(now, retryAt).toMillis();
        return Math.max(1L, (millis + 999L) / 1000L);
    }
}
