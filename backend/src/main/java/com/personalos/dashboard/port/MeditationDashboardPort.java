package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardMeditationSummary;

import java.time.LocalDate;
import java.util.UUID;

public interface MeditationDashboardPort {

    DashboardMeditationSummary getSummary(UUID userId, LocalDate date);
}
