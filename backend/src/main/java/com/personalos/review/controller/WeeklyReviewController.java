package com.personalos.review.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.review.dto.SaveWeeklyReviewRequest;
import com.personalos.review.dto.WeeklyReviewHistoryItem;
import com.personalos.review.dto.WeeklyReviewResponse;
import com.personalos.review.service.WeeklyReviewService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/weekly-reviews")
@RequiredArgsConstructor
@Tag(name = "Weekly Review", description = "Cross-module weekly summary, reflection notes, and syncing next-week priorities into Planner")
@SecurityRequirement(name = "sessionCookie")
public class WeeklyReviewController {

    private final WeeklyReviewService weeklyReviewService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getWeeklyReview",
            summary = "Get weekly review numbers, reflection, and next-week priorities",
            description = "Aggregates Focus, Meditation, Fitness, and Finance metrics for the requested week (defaults to last completed week)."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Weekly review returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<WeeklyReviewResponse> getWeeklyReview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Any date inside the week to review (normalized to week start); defaults to last week", example = "2027-01-04")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart
    ) {
        return ResponseEntity.ok(weeklyReviewService.getReview(currentUser.userId(), weekStart));
    }

    @PutMapping(value = "/{weekStart}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "saveWeeklyReview",
            summary = "Save weekly reflection and sync next-week priorities into Planner",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Weekly review saved"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<WeeklyReviewResponse> saveWeeklyReview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart,
            @Valid @RequestBody SaveWeeklyReviewRequest request
    ) {
        return ResponseEntity.ok(weeklyReviewService.saveReview(currentUser.userId(), weekStart, request));
    }

    @GetMapping(value = "/history", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listWeeklyReviewHistory", summary = "List past saved weekly reviews")
    public ResponseEntity<List<WeeklyReviewHistoryItem>> listHistory(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(weeklyReviewService.listHistory(currentUser.userId()));
    }
}
