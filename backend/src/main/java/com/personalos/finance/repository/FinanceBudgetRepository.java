package com.personalos.finance.repository;

import com.personalos.finance.model.FinanceBudgetEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FinanceBudgetRepository extends JpaRepository<FinanceBudgetEntity, UUID> {

    Optional<FinanceBudgetEntity> findByUserIdAndCategoryIdAndEffectiveFromMonth(
            UUID userId,
            UUID categoryId,
            String effectiveFromMonth
    );

    List<FinanceBudgetEntity> findByUserIdAndEffectiveFromMonthLessThanEqualOrderByEffectiveFromMonthDesc(
            UUID userId,
            String yearMonth
    );
}
