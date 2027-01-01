package com.personalos.habit.repository;

import com.personalos.habit.model.HabitEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HabitRepository extends JpaRepository<HabitEntity, UUID> {

    List<HabitEntity> findByUserIdOrderByCreatedAtAscIdAsc(UUID userId);

    Optional<HabitEntity> findByIdAndUserId(UUID id, UUID userId);
}
