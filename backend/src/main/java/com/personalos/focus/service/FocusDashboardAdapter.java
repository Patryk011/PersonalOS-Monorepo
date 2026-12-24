package com.personalos.focus.service;

import com.personalos.common.model.ActiveSessionKind;
import com.personalos.common.model.ActiveSessionStatus;
import com.personalos.dashboard.dto.DashboardActiveSession;
import com.personalos.dashboard.dto.DashboardFocusSummary;
import com.personalos.dashboard.port.FocusDashboardPort;
import com.personalos.focus.dto.ActiveFocusSessionResponse;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.dto.FocusSessionResponse;
import com.personalos.focus.model.FocusSessionKind;
import com.personalos.focus.model.FocusSessionStatus;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class FocusDashboardAdapter implements FocusDashboardPort {

    private final FocusService focusService;
    private final AccountService accountService;

    @Override
    public Optional<DashboardActiveSession> getActiveSession(UUID userId, Instant serverTime) {
        ActiveFocusSessionResponse activeWrapper = focusService.getActiveSession(userId);
        FocusSessionResponse active = activeWrapper.activeSession();
        if (active == null) {
            return Optional.empty();
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        List<FocusDayStatResponse> dayStats = focusService.getDailyStats(
                userId, active.sessionDate(), active.sessionDate()
        );
        FocusDayStatResponse dayStat = dayStats.isEmpty()
                ? new FocusDayStatResponse(active.sessionDate(), 0, 0, 0)
                : dayStats.getFirst();

        Integer sessionNumber = active.kind() == FocusSessionKind.WORK
                ? dayStat.completedSessions() + 1
                : null;
        int workInterval = Math.max(1, settings.focusWorkSeconds());
        Integer plannedSessionsToday = active.kind() == FocusSessionKind.WORK && dayStat.plannedSeconds() > 0
                ? (int) Math.round((double) dayStat.plannedSeconds() / workInterval)
                : null;

        return Optional.of(new DashboardActiveSession(
                active.id(),
                active.kind() == FocusSessionKind.WORK ? ActiveSessionKind.FOCUS_WORK : ActiveSessionKind.FOCUS_BREAK,
                active.status() == FocusSessionStatus.PAUSED ? ActiveSessionStatus.PAUSED : ActiveSessionStatus.RUNNING,
                active.taskId(),
                active.taskTitle(),
                sessionNumber,
                plannedSessionsToday,
                active.startedAt(),
                active.pausedAt(),
                active.pausedSeconds(),
                active.plannedSeconds(),
                serverTime
        ));
    }

    @Override
    public DashboardFocusSummary getSummary(UUID userId, LocalDate date, Instant serverTime) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        List<FocusDayStatResponse> stats = focusService.getDailyStats(userId, date, date);
        if (stats.isEmpty()) {
            return DashboardFocusSummary.empty();
        }
        FocusDayStatResponse today = stats.getFirst();
        int workInterval = Math.max(1, settings.focusWorkSeconds());
        int plannedSessions = today.plannedSeconds() > 0
                ? (int) Math.round((double) today.plannedSeconds() / workInterval)
                : 0;
        return new DashboardFocusSummary(
                today.plannedSeconds(),
                today.actualSeconds(),
                today.completedSessions(),
                plannedSessions
        );
    }
}
