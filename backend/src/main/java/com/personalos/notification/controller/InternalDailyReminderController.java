package com.personalos.notification.controller;

import com.personalos.notification.service.DailyReminderService;
import io.swagger.v3.oas.annotations.Hidden;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Internal endpoint invoked once daily by the Cloudflare Worker cron over Cloud Run IAM auth.
 * Intentionally outside {@code /api/} so the Worker never exposes it publicly.
 */
@Hidden
@RestController
@RequestMapping("/internal")
@RequiredArgsConstructor
public class InternalDailyReminderController {

    private final DailyReminderService dailyReminderService;

    @PostMapping("/daily-reminder")
    public ResponseEntity<Void> triggerDailyReminder() {
        dailyReminderService.dispatchDailyReminders();
        return ResponseEntity.noContent().build();
    }
}
