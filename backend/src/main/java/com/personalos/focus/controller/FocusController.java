package com.personalos.focus.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.focus.dto.ActiveFocusSessionResponse;
import com.personalos.focus.dto.FinishFocusSessionRequest;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.dto.FocusDeloadWeekResponse;
import com.personalos.focus.dto.FocusHourStatResponse;
import com.personalos.focus.dto.FocusOverviewResponse;
import com.personalos.focus.dto.FocusProgressionResponse;
import com.personalos.focus.dto.FocusSessionResponse;
import com.personalos.focus.dto.FocusTargetRequest;
import com.personalos.focus.dto.FocusTargetResponse;
import com.personalos.focus.dto.LogManualFocusSessionRequest;
import com.personalos.focus.dto.ScheduleFocusDeloadWeekRequest;
import com.personalos.focus.dto.StartFocusSessionRequest;
import com.personalos.focus.dto.UpdateFocusSessionRequest;
import com.personalos.focus.service.FocusService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/focus")
@RequiredArgsConstructor
@Tag(name = "Focus", description = "Focus timer sessions, history, and per-weekday focus targets")
@SecurityRequirement(name = "sessionCookie")
public class FocusController {

    private final FocusService focusService;

    @GetMapping(value = "/summary", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFocusOverview", summary = "Get Focus dashboard overview")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Focus overview returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusOverviewResponse> getFocusOverview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Local date (YYYY-MM-DD); defaults to today in the user's timezone")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(focusService.getOverview(currentUser.userId(), date));
    }

    @GetMapping(value = "/daily-stats", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getFocusDailyStats",
            summary = "Get daily focus stats for a date range up to 371 days (defaults to last 12 weeks / 84 days)"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daily focus stats returned"),
            @ApiResponse(responseCode = "400", description = "Invalid date range",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<FocusDayStatResponse>> getDailyStats(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(focusService.getDailyStats(currentUser.userId(), from, to));
    }

    @GetMapping(value = "/hourly-stats", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getFocusHourlyStats",
            summary = "Get 24-hour focus distribution in the user's timezone for a date range up to 371 days"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "24 hourly focus buckets returned"),
            @ApiResponse(responseCode = "400", description = "Invalid date range",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<FocusHourStatResponse>> getHourlyStats(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(focusService.getHourlyStats(currentUser.userId(), from, to));
    }

    @GetMapping(value = "/sessions/active", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getActiveFocusSession", summary = "Get currently active focus session")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Active session state returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<ActiveFocusSessionResponse> getActiveFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(focusService.getActiveSession(currentUser.userId()));
    }

    @GetMapping(value = "/sessions", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listFocusSessions", summary = "List focus sessions in a date range")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sessions returned"),
            @ApiResponse(responseCode = "400", description = "Invalid date range",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<FocusSessionResponse>> listFocusSessions(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(focusService.listSessions(currentUser.userId(), from, to));
    }

    @PostMapping(value = "/sessions", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "startFocusSession",
            summary = "Start a focus work or break timer session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Session started (or existing session returned for duplicate clientId)"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Linked task or plan item not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "An active focus session already exists",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> startFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody StartFocusSessionRequest request
    ) {
        FocusSessionResponse created = focusService.startSession(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PostMapping(value = "/sessions/manual", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "logManualFocusSession",
            summary = "Manually log a past focus work session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Past focus session logged"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Linked task not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> logManualFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody LogManualFocusSessionRequest request
    ) {
        FocusSessionResponse created = focusService.logManualSession(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/v1/focus/sessions/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PostMapping(value = "/sessions/{id}/pause", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "pauseFocusSession",
            summary = "Pause a running focus session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Session paused"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "Session cannot be paused in its current state",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> pauseFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(focusService.pauseSession(currentUser.userId(), id));
    }

    @PostMapping(value = "/sessions/{id}/resume", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "resumeFocusSession",
            summary = "Resume a paused focus session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Session resumed"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "Session cannot be resumed in its current state",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> resumeFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(focusService.resumeSession(currentUser.userId(), id));
    }

    @PostMapping(value = "/sessions/{id}/finish", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "finishFocusSession",
            summary = "Complete or end an active focus session early",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Session finished"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "Session is already finished",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> finishFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody(required = false) FinishFocusSessionRequest request
    ) {
        return ResponseEntity.ok(focusService.finishSession(currentUser.userId(), id, request));
    }

    @PostMapping(value = "/sessions/{id}/cancel", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "cancelFocusSession",
            summary = "Cancel and discard an active focus session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Session cancelled"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "Session cannot be cancelled",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> cancelFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(focusService.cancelSession(currentUser.userId(), id));
    }

    @PatchMapping(value = "/sessions/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateFocusSession",
            summary = "Edit a focus session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Session updated"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session or linked task not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusSessionResponse> updateFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateFocusSessionRequest request
    ) {
        return ResponseEntity.ok(focusService.updateSession(currentUser.userId(), id, request));
    }

    @DeleteMapping("/sessions/{id}")
    @Operation(
            operationId = "deleteFocusSession",
            summary = "Delete a focus session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Session deleted"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Focus session not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> deleteFocusSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        focusService.deleteSession(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/targets", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFocusTargets", summary = "Get effective per-weekday focus targets")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Targets returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusTargetResponse> getFocusTargets(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(focusService.getTargets(currentUser.userId(), date));
    }

    @PutMapping(value = "/targets", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "saveFocusTargets",
            summary = "Save effective-dated per-weekday focus targets",
            description = "Updates focus targets from effectiveFrom onwards without retroactively changing past dates.",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Targets saved"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusTargetResponse> saveFocusTargets(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody FocusTargetRequest request
    ) {
        return ResponseEntity.ok(focusService.saveTargets(currentUser.userId(), request));
    }

    @GetMapping(value = "/progression", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getFocusProgression",
            summary = "Get Focus progression overview: last week summary, target suggestion, and upcoming deload week"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Focus progression overview returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusProgressionResponse> getFocusProgression(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(focusService.getProgression(currentUser.userId()));
    }

    @PostMapping(value = "/progression/suggestions/{id}/accept", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "acceptFocusProgressionSuggestion",
            summary = "Accept a pending focus progression suggestion and save targets from weekStart",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Suggestion accepted and targets updated"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Progression suggestion not found or already resolved",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusTargetResponse> acceptFocusProgressionSuggestion(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(focusService.acceptProgressionSuggestion(currentUser.userId(), id));
    }

    @PostMapping("/progression/suggestions/{id}/dismiss")
    @Operation(
            operationId = "dismissFocusProgressionSuggestion",
            summary = "Dismiss a pending focus progression suggestion for the current week",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Suggestion dismissed"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Progression suggestion not found or already resolved",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> dismissFocusProgressionSuggestion(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        focusService.dismissProgressionSuggestion(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(value = "/progression/deload-week", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "scheduleFocusDeloadWeek",
            summary = "Schedule or move a 1-week focus deload (~60% target) without overwriting focus_targets",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Focus deload week scheduled"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FocusDeloadWeekResponse> scheduleFocusDeloadWeek(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody ScheduleFocusDeloadWeekRequest request
    ) {
        return ResponseEntity.ok(focusService.scheduleDeloadWeek(currentUser.userId(), request));
    }
}
