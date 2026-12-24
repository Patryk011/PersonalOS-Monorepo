package com.personalos.finance.repository;

import com.personalos.finance.model.RecurringExpenseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RecurringExpenseRepository extends JpaRepository<RecurringExpenseEntity, UUID> {

    List<RecurringExpenseEntity> findByUserIdOrderByDayOfMonthAscNameAsc(UUID userId);

    List<RecurringExpenseEntity> findByUserIdAndActiveTrueOrderByDayOfMonthAsc(UUID userId);

    Optional<RecurringExpenseEntity> findByIdAndUserId(UUID id, UUID userId);
}
