package com.personalos.review.service;

import com.personalos.review.dto.MonthlyReviewResponse;

import java.time.YearMonth;
import java.util.UUID;

public interface MonthlyReviewService {

    MonthlyReviewResponse getMonthlyReview(UUID userId, YearMonth requestedMonth);
}
