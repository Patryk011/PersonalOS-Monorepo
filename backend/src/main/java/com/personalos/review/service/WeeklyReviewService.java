package com.personalos.review.service;

import com.personalos.review.dto.SaveWeeklyReviewRequest;
import com.personalos.review.dto.WeeklyReviewHistoryItem;
import com.personalos.review.dto.WeeklyReviewResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface WeeklyReviewService {

    WeeklyReviewResponse getReview(UUID userId, LocalDate requestedWeekStart);

    WeeklyReviewResponse saveReview(UUID userId, LocalDate weekStart, SaveWeeklyReviewRequest request);

    List<WeeklyReviewHistoryItem> listHistory(UUID userId);
}
