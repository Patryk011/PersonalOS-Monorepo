package com.personalos.focus.repository;

import com.personalos.focus.model.FocusDeloadWeekEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FocusDeloadWeekRepository extends JpaRepository<FocusDeloadWeekEntity, UUID> {

    Optional<FocusDeloadWeekEntity> findByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);

    List<FocusDeloadWeekEntity> findByUserIdOrderByWeekStartDateAsc(UUID userId);

    List<FocusDeloadWeekEntity> findByUserIdAndWeekStartDateBetween(UUID userId, LocalDate from, LocalDate to);

    void deleteByUserIdAndWeekStartDateGreaterThanEqual(UUID userId, LocalDate weekStartDate);
}
