package com.personalos.finance.repository;

import com.personalos.finance.model.SavingsContributionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavingsContributionRepository extends JpaRepository<SavingsContributionEntity, UUID> {

    Optional<SavingsContributionEntity> findByUserIdAndClientId(UUID userId, UUID clientId);

    Optional<SavingsContributionEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<SavingsContributionEntity> findByIdAndGoalIdAndUserId(UUID id, UUID goalId, UUID userId);

    List<SavingsContributionEntity> findByUserIdOrderByContributionDateDescCreatedAtDesc(UUID userId);

    List<SavingsContributionEntity> findByUserIdAndGoalIdOrderByContributionDateDescCreatedAtDesc(UUID userId, UUID goalId);

    List<SavingsContributionEntity> findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );
}
