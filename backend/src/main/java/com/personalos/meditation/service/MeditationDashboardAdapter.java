package com.personalos.meditation.service;

import com.personalos.common.model.ActiveSessionKind;
import com.personalos.common.model.ActiveSessionStatus;
import com.personalos.dashboard.dto.DashboardActiveSession;
import com.personalos.dashboard.dto.DashboardMeditationSummary;
import com.personalos.dashboard.port.MeditationDashboardPort;
import com.personalos.meditation.model.MeditationSessionStatus;
import com.personalos.meditation.model.MeditationTimeOfDay;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MeditationDashboardAdapter implements MeditationDashboardPort {

    private final MeditationService meditationService;

    @Override
    public DashboardMeditationSummary getSummary(UUID userId, LocalDate date) {
        return meditationService.getDailySummary(userId, date);
    }

    @Override
    public Optional<DashboardActiveSession> getActiveSession(UUID userId, Instant serverTime) {
        return meditationService.getActiveSession(userId)
                .map(session -> new DashboardActiveSession(
                        session.id(),
                        ActiveSessionKind.MEDITATION,
                        session.status() == MeditationSessionStatus.PAUSED
                                ? ActiveSessionStatus.PAUSED
                                : ActiveSessionStatus.RUNNING,
                        null,
                        session.timeOfDay() == MeditationTimeOfDay.MORNING
                                ? "Morning meditation"
                                : "Evening meditation",
                        null,
                        null,
                        session.startedAt(),
                        session.pausedAt(),
                        session.pausedSeconds(),
                        session.plannedSeconds(),
                        serverTime
                ));
    }
}
