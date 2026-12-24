package com.personalos.fitness.repository;

import com.personalos.fitness.model.ExerciseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ExerciseRepository extends JpaRepository<ExerciseEntity, UUID> {

    List<ExerciseEntity> findByUserIdOrderByNameAsc(UUID userId);

    Optional<ExerciseEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<ExerciseEntity> findByUserIdAndNameIgnoreCase(UUID userId, String name);
}
