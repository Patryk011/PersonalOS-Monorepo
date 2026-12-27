package com.personalos.fitness.repository;

import com.personalos.fitness.model.FitnessScheduleOverrideEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FitnessScheduleOverrideRepository extends JpaRepository<FitnessScheduleOverrideEntity, UUID> {

    Optional<FitnessScheduleOverrideEntity> findByUserIdAndOverrideDate(UUID userId, LocalDate overrideDate);

    List<FitnessScheduleOverrideEntity> findByUserIdAndOverrideDateBetween(UUID userId, LocalDate from, LocalDate to);

    void deleteByUserIdAndOverrideDate(UUID userId, LocalDate overrideDate);
}
