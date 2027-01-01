package com.personalos.security;

import com.personalos.common.config.AppProperties;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.OptionalLong;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

@Component
public class AccountRateLimiter {

    // shortcut: in-memory per-account sliding window is sufficient while Cloud Run runs with max-instances=1.
    // Move to shared storage (e.g. Redis or PostgreSQL) before scaling horizontally.
    private final Clock clock;
    private final int maxRequests;
    private final Duration window;
    private final ConcurrentHashMap<UUID, Deque<Instant>> requests = new ConcurrentHashMap<>();
    private final AtomicReference<Instant> lastSweepAt;

    public AccountRateLimiter(Clock clock, AppProperties appProperties) {
        this.clock = clock;
        this.maxRequests = appProperties.security().accountRateLimitMaxRequests();
        this.window = Duration.ofSeconds(appProperties.security().accountRateLimitWindowSeconds());
        this.lastSweepAt = new AtomicReference<>(clock.instant());
    }

    /**
     * Records a request for the given account if within the rate limit.
     *
     * @return empty when allowed, or the {@code Retry-After} duration in seconds when rate-limited
     */
    public OptionalLong tryConsume(UUID userId) {
        Instant now = clock.instant();
        sweepIfDue(now);
        AtomicReference<OptionalLong> rejected = new AtomicReference<>(OptionalLong.empty());
        requests.compute(userId, (ignored, bucket) -> {
            Deque<Instant> target = bucket != null ? bucket : new ArrayDeque<>();
            evictExpired(target, now);
            if (target.size() >= maxRequests) {
                Instant oldest = target.peekFirst();
                long retryAfter = oldest != null
                        ? computeRetryAfterSeconds(now, oldest.plus(window))
                        : Math.max(1L, window.toSeconds());
                rejected.set(OptionalLong.of(retryAfter));
                return target;
            }
            target.addLast(now);
            return target;
        });
        return rejected.get();
    }

    int activeKeyCount() {
        return requests.size();
    }

    private void sweepIfDue(Instant now) {
        Instant previous = lastSweepAt.get();
        if (now.isBefore(previous.plus(window))) {
            return;
        }
        if (!lastSweepAt.compareAndSet(previous, now)) {
            return;
        }
        for (UUID key : requests.keySet()) {
            requests.computeIfPresent(key, (ignored, bucket) -> {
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
