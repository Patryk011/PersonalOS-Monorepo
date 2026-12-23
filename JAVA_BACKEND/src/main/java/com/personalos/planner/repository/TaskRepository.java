package com.personalos.planner.repository;

import com.personalos.common.model.TaskStatus;
import com.personalos.planner.model.TaskEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskRepository extends JpaRepository<TaskEntity, UUID> {

    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByIdAndUserId(UUID id, UUID userId);

    List<TaskEntity> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<TaskEntity> findByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, TaskStatus status);

    List<TaskEntity> findByUserIdAndPriorityDateOrderByPriorityRankAscCreatedAtAsc(UUID userId, LocalDate priorityDate);

    long countByUserIdAndPriorityDate(UUID userId, LocalDate priorityDate);

    long countByUserIdAndPriorityDateAndIdNot(UUID userId, LocalDate priorityDate, UUID id);

    @Query("""
            SELECT t FROM TaskEntity t
            WHERE t.userId = :userId
              AND t.status IN ('OPEN', 'IN_PROGRESS')
              AND NOT EXISTS (
                  SELECT 1 FROM PlanItemEntity p
                  WHERE p.userId = :userId AND p.taskId = t.id AND p.status <> 'SKIPPED'
              )
            ORDER BY t.createdAt DESC
            """)
    List<TaskEntity> findUnscheduledByUserId(@Param("userId") UUID userId);
}
