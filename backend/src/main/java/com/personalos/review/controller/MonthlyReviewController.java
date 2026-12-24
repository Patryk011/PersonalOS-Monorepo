package com.personalos.review.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.review.dto.MonthlyReviewResponse;
import com.personalos.review.service.MonthlyReviewService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;

@RestController
@RequestMapping("/api/v1/monthly-reviews")
@RequiredArgsConstructor
@Tag(name = "Weekly Review")
@SecurityRequirement(name = "sessionCookie")
public class MonthlyReviewController {

    private final MonthlyReviewService monthlyReviewService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getMonthlyReview",
            summary = "Get cross-module monthly review summary",
            description = "Aggregates weekly Focus, Meditation, and Fitness totals plus monthly Finance trends for the requested month (defaults to previous completed month)."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Monthly review returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<MonthlyReviewResponse> getMonthlyReview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Month in YYYY-MM format (defaults to previous month)", example = "2026-12")
            @RequestParam(required = false) YearMonth month
    ) {
        return ResponseEntity.ok(monthlyReviewService.getMonthlyReview(currentUser.userId(), month));
    }
}
