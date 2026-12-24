package com.personalos.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(name = "SaveWeeklyReviewRequest", description = "Save reflection notes and up to three priorities for next week.")
public record SaveWeeklyReviewRequest(
        @Size(max = 4000)
        @Schema(description = "Wins from the week", nullable = true)
        String wins,

        @Size(max = 4000)
        @Schema(description = "Difficulties encountered during the week", nullable = true)
        String difficulties,

        @Size(max = 4000)
        @Schema(description = "Lessons or adjustments for next week", nullable = true)
        String lessons,

        @Size(max = 3, message = "Choose at most three priorities for next week")
        @Schema(description = "Up to three priority titles; synced as priority tasks on the start of next week", nullable = true)
        List<@Size(max = 200) String> nextWeekPriorities,

        @Schema(description = "If true, marks this weekly review as completed", example = "true", nullable = true)
        Boolean markCompleted
) {}
