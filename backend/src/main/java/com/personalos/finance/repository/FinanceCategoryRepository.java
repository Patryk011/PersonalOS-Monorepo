package com.personalos.finance.repository;

import com.personalos.finance.model.FinanceCategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FinanceCategoryRepository extends JpaRepository<FinanceCategoryEntity, UUID> {

    List<FinanceCategoryEntity> findByUserIdOrderByNameAsc(UUID userId);

    Optional<FinanceCategoryEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<FinanceCategoryEntity> findByUserIdAndNameIgnoreCase(UUID userId, String name);
}
