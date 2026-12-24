package com.personalos.meditation.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.meditation.dto.FinishMeditationSessionRequest;
import com.personalos.meditation.dto.LogMeditationEntryRequest;
import com.personalos.meditation.dto.MeditationOverviewResponse;
import com.personalos.meditation.dto.MeditationSessionResponse;
import com.personalos.meditation.dto.StartMeditationSessionRequest;
import com.personalos.meditation.dto.UpdateMeditationSessionRequest;
import com.personalos.meditation.service.MeditationService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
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
@RequestMapping("/api/v1/meditation")
@RequiredArgsConstructor
@Tag(name = "Meditation", description = "Morning and evening meditation timer, notes, history, and weekly regularity")
@SecurityRequirement(name = "sessionCookie")
public class MeditationController {

    private final MeditationService meditationService;

    @GetMapping(value = "/summary", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getMeditationOverview", summary = "Get Meditation dashboard summary and weekly regularity")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Meditation overview returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<MeditationOverviewResponse> getOverview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(meditationService.getOverview(currentUser.userId(), date));
    }

    @GetMapping(value = "/sessions", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listMeditationSessions", summary = "List meditation sessions in a date range")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Meditation sessions returned"),
            @ApiResponse(responseCode = "400", description = "Invalid date range",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<MeditationSessionResponse>> listSessions(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(meditationService.listSessions(currentUser.userId(), from, to));
    }

    @PostMapping(value = "/sessions", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "startMeditationSession",
            summary = "Start a morning or evening meditation timer",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Meditation session started"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "An active meditation session already exists",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<MeditationSessionResponse> startSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody StartMeditationSessionRequest request
    ) {
        MeditationSessionResponse created = meditationService.startSession(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PostMapping(value = "/sessions/log", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "logMeditationEntry",
            summary = "Log a completed or skipped meditation slot",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Meditation entry saved"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<MeditationSessionResponse> logEntry(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody LogMeditationEntryRequest request
    ) {
        MeditationSessionResponse created = meditationService.logEntry(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/v1/meditation/sessions/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PostMapping(value = "/sessions/{id}/pause", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "pauseMeditationSession",
            summary = "Pause a running meditation session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<MeditationSessionResponse> pauseSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(meditationService.pauseSession(currentUser.userId(), id));
    }

    @PostMapping(value = "/sessions/{id}/resume", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "resumeMeditationSession",
            summary = "Resume a paused meditation session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<MeditationSessionResponse> resumeSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(meditationService.resumeSession(currentUser.userId(), id));
    }

    @PostMapping(value = "/sessions/{id}/finish", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "finishMeditationSession",
            summary = "Finish an active meditation session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<MeditationSessionResponse> finishSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody(required = false) FinishMeditationSessionRequest request
    ) {
        return ResponseEntity.ok(meditationService.finishSession(currentUser.userId(), id, request));
    }

    @PostMapping(value = "/sessions/{id}/cancel", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "cancelMeditationSession",
            summary = "Cancel an active meditation session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<MeditationSessionResponse> cancelSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(meditationService.cancelSession(currentUser.userId(), id));
    }

    @PatchMapping(value = "/sessions/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateMeditationSession",
            summary = "Update a meditation session's note or duration",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<MeditationSessionResponse> updateSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateMeditationSessionRequest request
    ) {
        return ResponseEntity.ok(meditationService.updateSession(currentUser.userId(), id, request));
    }

    @DeleteMapping("/sessions/{id}")
    @Operation(
            operationId = "deleteMeditationSession",
            summary = "Delete a meditation session",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteSession(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        meditationService.deleteSession(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }
}
