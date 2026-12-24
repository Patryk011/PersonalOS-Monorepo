package com.personalos.fitness.service;

import com.personalos.dashboard.dto.DashboardFitnessSummary;
import com.personalos.dashboard.port.FitnessDashboardPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class FitnessDashboardAdapter implements FitnessDashboardPort {

    private final FitnessService fitnessService;

    @Override
    public DashboardFitnessSummary getSummary(UUID userId, LocalDate date) {
        return fitnessService.getDailySummary(userId, date);
    }
}
