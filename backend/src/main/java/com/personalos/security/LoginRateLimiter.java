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

@Component
public class LoginRateLimiter {

    private final Clock clock;
    private final int maxAttempts;
    private final Duration window;
    private final ConcurrentHashMap<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();

    public LoginRateLimiter(Clock clock, AppProperties appProperties) {
        this.clock = clock;
        this.maxAttempts = appProperties.security().loginRateLimitMaxAttempts();
        this.window = Duration.ofMinutes(appProperties.security().loginRateLimitWindowMinutes());
    }

    public void checkAllowed(String key) {
        Instant now = clock.instant();
        Deque<Instant> bucket = attempts.get(key);
        if (bucket == null) {
            return;
        }
        synchronized (bucket) {
            evictExpired(bucket, now);
            if (bucket.size() >= maxAttempts) {
                Instant oldest = bucket.peekFirst();
                long retryAfter = oldest != null
                        ? Math.max(1L, Duration.between(now, oldest.plus(window)).toSeconds())
                        : window.toSeconds();
                throw new RateLimitExceededException(
                        "Too many failed sign-in attempts. Try again later.",
                        retryAfter
                );
            }
        }
    }

    public void recordFailure(String key) {
        Instant now = clock.instant();
        Deque<Instant> bucket = attempts.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (bucket) {
            evictExpired(bucket, now);
            bucket.addLast(now);
        }
    }

    public void clear(String key) {
        attempts.remove(key);
    }

    private void evictExpired(Deque<Instant> bucket, Instant now) {
        Instant cutoff = now.minus(window);
        while (!bucket.isEmpty() && !bucket.peekFirst().isAfter(cutoff)) {
            bucket.removeFirst();
        }
    }
}
