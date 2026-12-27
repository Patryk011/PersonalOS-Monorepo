package com.personalos.finance.service;

import com.personalos.finance.model.IncomeSourceEntity;
import com.personalos.finance.model.PlannedPaymentEntity;
import com.personalos.finance.model.RecurringExpenseEntity;
import com.personalos.finance.model.TransactionType;
import com.personalos.finance.repository.IncomeSourceRepository;
import com.personalos.finance.repository.PlannedPaymentRepository;
import com.personalos.finance.repository.RecurringExpenseRepository;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class PlannedPaymentMaterializer {

    private final IncomeSourceRepository incomeSourceRepository;
    private final RecurringExpenseRepository recurringExpenseRepository;
    private final PlannedPaymentRepository plannedPaymentRepository;
    private final AccountService accountService;
    private final Clock clock;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void ensureMonthMaterialized(UUID userId, YearMonth yearMonth) {
        String ymKey = yearMonth.toString();
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(accountService.getSettings(userId).timezone());

        List<IncomeSourceEntity> incomes = incomeSourceRepository.findByUserIdAndActiveTrueOrderByDayOfMonthAsc(userId);
        for (IncomeSourceEntity source : incomes) {
            YearMonth createdMonth = YearMonth.from(source.getCreatedAt().atZone(zone).toLocalDate());
            if (yearMonth.isBefore(createdMonth)) {
                continue;
            }
            if (!plannedPaymentRepository.existsByUserIdAndSourceTypeAndSourceIdAndYearMonth(
                    userId, TransactionType.INCOME, source.getId(), ymKey)) {
                LocalDate dueDate = yearMonth.atDay(Math.min(source.getDayOfMonth(), yearMonth.lengthOfMonth()));
                PlannedPaymentEntity payment = new PlannedPaymentEntity(
                        UUID.randomUUID(),
                        userId,
                        TransactionType.INCOME,
                        source.getId(),
                        ymKey,
                        source.getName(),
                        null,
                        source.getExpectedAmountMinor(),
                        source.getCurrency(),
                        dueDate,
                        now
                );
                saveIgnoringDuplicate(payment);
            }
        }

        List<RecurringExpenseEntity> expenses = recurringExpenseRepository.findByUserIdAndActiveTrueOrderByDayOfMonthAsc(userId);
        for (RecurringExpenseEntity source : expenses) {
            YearMonth createdMonth = YearMonth.from(source.getCreatedAt().atZone(zone).toLocalDate());
            if (yearMonth.isBefore(createdMonth)) {
                continue;
            }
            if (!plannedPaymentRepository.existsByUserIdAndSourceTypeAndSourceIdAndYearMonth(
                    userId, TransactionType.EXPENSE, source.getId(), ymKey)) {
                LocalDate dueDate = yearMonth.atDay(Math.min(source.getDayOfMonth(), yearMonth.lengthOfMonth()));
                PlannedPaymentEntity payment = new PlannedPaymentEntity(
                        UUID.randomUUID(),
                        userId,
                        TransactionType.EXPENSE,
                        source.getId(),
                        ymKey,
                        source.getName(),
                        source.getCategoryId(),
                        source.getExpectedAmountMinor(),
                        source.getCurrency(),
                        dueDate,
                        now
                );
                saveIgnoringDuplicate(payment);
            }
        }
    }

    private void saveIgnoringDuplicate(PlannedPaymentEntity payment) {
        try {
            plannedPaymentRepository.saveAndFlush(payment);
        } catch (DataIntegrityViolationException ignored) {
            // Concurrent request already materialized this (userId, sourceType, sourceId, yearMonth) row
        }
    }
}
