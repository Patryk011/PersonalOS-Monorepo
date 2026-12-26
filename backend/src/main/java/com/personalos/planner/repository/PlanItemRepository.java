package com.personalos.planner.repository;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.planner.model.PlanItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlanItemRepository extends JpaRepository<PlanItemEntity, UUID> {

    Optional<PlanItemEntity> findByIdAndUserId(UUID id, UUID userId);

    List<PlanItemEntity> findByUserIdAndPlanDateOrderByStartTimeAscCreatedAtAsc(UUID userId, LocalDate planDate);

    List<PlanItemEntity> findByUserIdOrderByPlanDateDescStartTimeAsc(UUID userId);

    List<PlanItemEntity> findByUserIdAndPlanDateBetweenOrderByPlanDateAscStartTimeAsc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    void deleteByUserIdAndPlanDate(UUID userId, LocalDate planDate);

    void deleteByUserIdAndPlanDateAndStatusIn(UUID userId, LocalDate planDate, Collection<PlanItemStatus> statuses);

    long deleteByUserIdAndPlanDateBetweenAndStatusIn(
            UUID userId,
            LocalDate from,
            LocalDate to,
            Collection<PlanItemStatus> statuses
    );
}
