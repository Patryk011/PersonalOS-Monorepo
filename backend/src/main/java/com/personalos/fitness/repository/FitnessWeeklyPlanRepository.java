package com.personalos.fitness.repository;

import com.personalos.fitness.model.FitnessWeeklyPlanEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FitnessWeeklyPlanRepository extends JpaRepository<FitnessWeeklyPlanEntity, UUID> {

    @EntityGraph(attributePaths = "exercises")
    List<FitnessWeeklyPlanEntity> findByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescDayOfWeekAsc(
            UUID userId,
            LocalDate date
    );

    Optional<FitnessWeeklyPlanEntity> findFirstByUserIdOrderByEffectiveFromDesc(UUID userId);

    @EntityGraph(attributePaths = "exercises")
    List<FitnessWeeklyPlanEntity> findByUserIdAndEffectiveFromOrderByDayOfWeekAsc(
            UUID userId,
            LocalDate effectiveFrom
    );

    void deleteByUserIdAndEffectiveFrom(UUID userId, LocalDate effectiveFrom);
}
