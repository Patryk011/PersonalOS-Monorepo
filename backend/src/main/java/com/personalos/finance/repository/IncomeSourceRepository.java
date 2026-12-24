package com.personalos.finance.repository;

import com.personalos.finance.model.IncomeSourceEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncomeSourceRepository extends JpaRepository<IncomeSourceEntity, UUID> {

    List<IncomeSourceEntity> findByUserIdOrderByDayOfMonthAscNameAsc(UUID userId);

    List<IncomeSourceEntity> findByUserIdAndActiveTrueOrderByDayOfMonthAsc(UUID userId);

    Optional<IncomeSourceEntity> findByIdAndUserId(UUID id, UUID userId);
}
