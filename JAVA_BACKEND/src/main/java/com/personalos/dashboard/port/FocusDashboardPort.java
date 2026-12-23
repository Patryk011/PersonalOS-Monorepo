package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardActiveSession;
import com.personalos.dashboard.dto.DashboardFocusSummary;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface FocusDashboardPort {

    Optional<DashboardActiveSession> getActiveSession(UUID userId, Instant serverTime);

    DashboardFocusSummary getSummary(UUID userId, LocalDate date, Instant serverTime);
}
