package com.personalos.finance.repository;

import com.personalos.common.model.PlannedPaymentStatus;
import com.personalos.finance.model.PlannedPaymentEntity;
import com.personalos.finance.model.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlannedPaymentRepository extends JpaRepository<PlannedPaymentEntity, UUID> {

    Optional<PlannedPaymentEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<PlannedPaymentEntity> findByUserIdAndConfirmedTransactionId(UUID userId, UUID confirmedTransactionId);

    List<PlannedPaymentEntity> findByUserIdAndYearMonthOrderByDueDateAscTitleAsc(UUID userId, String yearMonth);

    List<PlannedPaymentEntity> findByUserIdAndDueDateBetweenOrderByDueDateAscTitleAsc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    List<PlannedPaymentEntity> findByUserIdAndSourceTypeAndStatusOrderByDueDateAsc(
            UUID userId,
            TransactionType sourceType,
            PlannedPaymentStatus status
    );

    boolean existsByUserIdAndSourceTypeAndSourceIdAndYearMonth(
            UUID userId,
            TransactionType sourceType,
            UUID sourceId,
            String yearMonth
    );

    List<PlannedPaymentEntity> findByUserIdAndSourceTypeAndSourceIdAndStatusAndYearMonthGreaterThanEqual(
            UUID userId,
            TransactionType sourceType,
            UUID sourceId,
            PlannedPaymentStatus status,
            String yearMonth
    );
}
