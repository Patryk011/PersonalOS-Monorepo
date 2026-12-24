package com.personalos.finance.service;

import com.personalos.dashboard.dto.DashboardNextPayment;
import com.personalos.dashboard.port.FinanceDashboardPort;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class FinanceDashboardAdapter implements FinanceDashboardPort {

    private final FinanceService financeService;

    @Override
    public Optional<DashboardNextPayment> getNextPayment(UUID userId, LocalDate date) {
        return financeService.getNextPayment(userId, date);
    }
}
