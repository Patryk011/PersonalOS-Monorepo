package com.personalos.habit.repository;

import com.personalos.habit.model.HabitScheduleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HabitScheduleRepository extends JpaRepository<HabitScheduleEntity, UUID> {

    List<HabitScheduleEntity> findByHabitIdOrderByEffectiveFromAsc(UUID habitId);

    List<HabitScheduleEntity> findByHabitIdInOrderByEffectiveFromAsc(Collection<UUID> habitIds);

    Optional<HabitScheduleEntity> findByHabitIdAndEffectiveFrom(UUID habitId, LocalDate effectiveFrom);
}
