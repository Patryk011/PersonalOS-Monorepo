package com.personalos.fitness.repository;

import com.personalos.fitness.model.WorkoutEntity;
import com.personalos.fitness.model.WorkoutStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkoutRepository extends JpaRepository<WorkoutEntity, UUID> {

    @EntityGraph(attributePaths = "sets")
    Optional<WorkoutEntity> findWithSetsByIdAndUserId(UUID id, UUID userId);

    @EntityGraph(attributePaths = "sets")
    Optional<WorkoutEntity> findWithSetsByUserIdAndClientId(UUID userId, UUID clientId);

    @EntityGraph(attributePaths = "sets")
    List<WorkoutEntity> findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    @EntityGraph(attributePaths = "sets")
    List<WorkoutEntity> findWithSetsByUserIdAndTitleIgnoreCaseAndStatusOrderByWorkoutDateDescStartedAtDesc(
            UUID userId,
            String title,
            WorkoutStatus status
    );

    @EntityGraph(attributePaths = "sets")
    List<WorkoutEntity> findWithSetsByUserIdOrderByWorkoutDateDescStartedAtDesc(UUID userId);

    @EntityGraph(attributePaths = "sets")
    List<WorkoutEntity> findTop10WithSetsByUserIdAndStatusOrderByWorkoutDateDescStartedAtDesc(
            UUID userId,
            WorkoutStatus status
    );

    List<WorkoutEntity> findByUserIdAndPlanItemId(UUID userId, UUID planItemId);

    Optional<WorkoutEntity> findFirstByUserIdAndStatusOrderByStartedAtDesc(UUID userId, WorkoutStatus status);

    List<WorkoutEntity> findByUserIdAndStatusAndWorkoutDateBetween(
            UUID userId,
            WorkoutStatus status,
            LocalDate from,
            LocalDate to
    );
}
