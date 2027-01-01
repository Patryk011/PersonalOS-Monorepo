package com.personalos.habit.repository;

import com.personalos.habit.model.HabitDayEntryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HabitDayEntryRepository extends JpaRepository<HabitDayEntryEntity, UUID> {

    List<HabitDayEntryEntity> findByHabitIdOrderByEntryDateAsc(UUID habitId);

    List<HabitDayEntryEntity> findByHabitIdInOrderByEntryDateAsc(Collection<UUID> habitIds);

    Optional<HabitDayEntryEntity> findByHabitIdAndEntryDate(UUID habitId, LocalDate entryDate);

    void deleteByHabitIdAndEntryDate(UUID habitId, LocalDate entryDate);
}
