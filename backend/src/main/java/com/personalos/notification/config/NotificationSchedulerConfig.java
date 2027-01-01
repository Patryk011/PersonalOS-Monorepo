package com.personalos.notification.config;

import com.personalos.notification.service.NotificationDispatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.Clock;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "app.notifications.scheduler-enabled", havingValue = "true", matchIfMissing = false)
@RequiredArgsConstructor
public class NotificationSchedulerConfig {

    private final NotificationDispatchService dispatchService;
    private final Clock clock;

    @Scheduled(fixedDelayString = "${app.notifications.poll-interval-ms:60000}")
    public void pollAndDispatch() {
        dispatchService.dispatchDueNotifications(clock.instant());
    }
}
