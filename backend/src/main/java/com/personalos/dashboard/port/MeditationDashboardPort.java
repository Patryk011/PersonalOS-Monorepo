package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardActiveSession;
import com.personalos.dashboard.dto.DashboardMeditationSummary;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface MeditationDashboardPort {

    DashboardMeditationSummary getSummary(UUID userId, LocalDate date);

    default Optional<DashboardActiveSession> getActiveSession(UUID userId, Instant serverTime) {
        return Optional.empty();
    }
}
