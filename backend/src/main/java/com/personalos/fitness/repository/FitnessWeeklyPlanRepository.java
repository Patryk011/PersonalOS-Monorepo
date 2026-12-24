package com.personalos.fitness.repository;

import com.personalos.fitness.model.FitnessWeeklyPlanEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FitnessWeeklyPlanRepository extends JpaRepository<FitnessWeeklyPlanEntity, UUID> {

    List<FitnessWeeklyPlanEntity> findByUserIdOrderByDayOfWeekAsc(UUID userId);

    void deleteByUserId(UUID userId);
}
