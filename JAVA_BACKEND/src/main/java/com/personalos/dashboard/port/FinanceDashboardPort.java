package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardNextPayment;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface FinanceDashboardPort {

    Optional<DashboardNextPayment> getNextPayment(UUID userId, LocalDate date);
}
