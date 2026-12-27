package com.personalos.focus.repository;

import com.personalos.focus.model.FocusProgressionDecisionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface FocusProgressionDecisionRepository extends JpaRepository<FocusProgressionDecisionEntity, UUID> {

    Optional<FocusProgressionDecisionEntity> findByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);
}
