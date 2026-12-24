package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardFitnessSummary;

import java.time.LocalDate;
import java.util.UUID;

public interface FitnessDashboardPort {

    DashboardFitnessSummary getSummary(UUID userId, LocalDate date);
}
