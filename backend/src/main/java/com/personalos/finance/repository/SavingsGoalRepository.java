package com.personalos.finance.repository;

import com.personalos.finance.model.SavingsGoalEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoalEntity, UUID> {

    List<SavingsGoalEntity> findByUserIdOrderByCreatedAtAsc(UUID userId);

    Optional<SavingsGoalEntity> findByIdAndUserId(UUID id, UUID userId);
}
