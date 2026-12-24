package com.personalos.review.repository;

import com.personalos.review.model.WeeklyReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WeeklyReviewRepository extends JpaRepository<WeeklyReviewEntity, UUID> {

    Optional<WeeklyReviewEntity> findByUserIdAndWeekStartDate(UUID userId, LocalDate weekStartDate);

    List<WeeklyReviewEntity> findByUserIdOrderByWeekStartDateDesc(UUID userId);
}
