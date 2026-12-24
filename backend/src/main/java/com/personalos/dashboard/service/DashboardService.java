package com.personalos.dashboard.service;

import com.personalos.dashboard.dto.DashboardResponse;

import java.time.LocalDate;
import java.util.UUID;

public interface DashboardService {

    DashboardResponse getDashboard(UUID userId, LocalDate requestedDate);
}
