package com.personalos.fitness.repository;

import com.personalos.fitness.model.FitnessDeloadWeekEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface FitnessDeloadWeekRepository extends JpaRepository<FitnessDeloadWeekEntity, UUID> {

    Optional<FitnessDeloadWeekEntity> findByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);

    void deleteByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);
}
