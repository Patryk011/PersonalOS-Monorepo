package com.personalos.dashboard.service;

import com.personalos.dashboard.dto.DashboardActiveSession;
import com.personalos.dashboard.dto.DashboardFitnessSummary;
import com.personalos.dashboard.dto.DashboardFocusSummary;
import com.personalos.dashboard.dto.DashboardMeditationSummary;
import com.personalos.dashboard.dto.DashboardNextPayment;
import com.personalos.dashboard.dto.DashboardPriorityItem;
import com.personalos.dashboard.dto.DashboardResponse;
import com.personalos.dashboard.dto.DashboardTimelineItem;
import com.personalos.dashboard.dto.DashboardUpcomingItem;
import com.personalos.dashboard.port.FinanceDashboardPort;
import com.personalos.dashboard.port.FitnessDashboardPort;
import com.personalos.dashboard.port.FocusDashboardPort;
import com.personalos.dashboard.port.MeditationDashboardPort;
import com.personalos.dashboard.port.PlannerDashboardPort;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.AppModule;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final AccountService accountService;
    private final PlannerDashboardPort plannerDashboardPort;
    private final FocusDashboardPort focusDashboardPort;
    private final MeditationDashboardPort meditationDashboardPort;
    private final FitnessDashboardPort fitnessDashboardPort;
    private final FinanceDashboardPort financeDashboardPort;
    private final Clock clock;

    @Override
    public DashboardResponse getDashboard(UUID userId, LocalDate requestedDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(settings.timezone());
        ZonedDateTime userNow = now.atZone(zone);
        LocalDate effectiveDate = requestedDate != null ? requestedDate : userNow.toLocalDate();
        LocalTime referenceTime = effectiveDate.equals(userNow.toLocalDate()) ? userNow.toLocalTime() : LocalTime.MIN;

        Set<AppModule> enabled = settings.enabledModules().isEmpty()
                ? EnumSet.noneOf(AppModule.class)
                : EnumSet.copyOf(settings.enabledModules());

        List<DashboardTimelineItem> timeline = plannerDashboardPort.getTimeline(userId, effectiveDate);
        List<DashboardPriorityItem> priorities = plannerDashboardPort.getPriorities(userId, effectiveDate);
        List<DashboardUpcomingItem> upcoming = plannerDashboardPort.getUpcoming(userId, effectiveDate, referenceTime);

        DashboardActiveSession activeSession = enabled.contains(AppModule.FOCUS)
                ? focusDashboardPort.getActiveSession(userId, now).orElse(null)
                : null;
        if (activeSession == null && enabled.contains(AppModule.MEDITATION)) {
            activeSession = meditationDashboardPort.getActiveSession(userId, now).orElse(null);
        }
        DashboardFocusSummary focus = enabled.contains(AppModule.FOCUS)
                ? focusDashboardPort.getSummary(userId, effectiveDate, now)
                : null;
        DashboardMeditationSummary meditation = enabled.contains(AppModule.MEDITATION)
                ? meditationDashboardPort.getSummary(userId, effectiveDate)
                : null;
        DashboardFitnessSummary fitness = enabled.contains(AppModule.FITNESS)
                ? fitnessDashboardPort.getSummary(userId, effectiveDate)
                : null;
        DashboardNextPayment nextPayment = enabled.contains(AppModule.FINANCE)
                ? financeDashboardPort.getNextPayment(userId, effectiveDate).orElse(null)
                : null;

        boolean emptyState = activeSession == null
                && timeline.isEmpty()
                && priorities.isEmpty()
                && (focus == null || (focus.plannedSeconds() == 0 && focus.actualSeconds() == 0))
                && (meditation == null || (meditation.plannedSeconds() == 0 && meditation.actualSeconds() == 0))
                && (fitness == null || (fitness.workoutTitle() == null && !fitness.recoveryDay()))
                && nextPayment == null;

        return new DashboardResponse(
                effectiveDate,
                now,
                settings.timezone(),
                settings.dayStartTime(),
                settings.dayEndTime(),
                settings.enabledModules(),
                emptyState,
                activeSession,
                upcoming,
                timeline,
                priorities,
                focus,
                meditation,
                fitness,
                nextPayment
        );
    }
}
