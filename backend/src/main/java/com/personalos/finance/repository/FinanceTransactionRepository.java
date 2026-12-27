package com.personalos.finance.repository;

import com.personalos.finance.model.FinanceTransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FinanceTransactionRepository extends JpaRepository<FinanceTransactionEntity, UUID> {

    Optional<FinanceTransactionEntity> findByIdAndUserId(UUID id, UUID userId);

    List<FinanceTransactionEntity> findByUserIdAndIdIn(UUID userId, Collection<UUID> ids);

    Optional<FinanceTransactionEntity> findByUserIdAndClientId(UUID userId, UUID clientId);

    List<FinanceTransactionEntity> findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    List<FinanceTransactionEntity> findByUserIdOrderByTransactionDateDescCreatedAtDesc(UUID userId);
}
