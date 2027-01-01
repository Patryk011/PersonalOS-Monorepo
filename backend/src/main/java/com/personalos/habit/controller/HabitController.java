package com.personalos.habit.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.habit.dto.HabitResponse;
import com.personalos.habit.dto.SaveHabitRequest;
import com.personalos.habit.dto.SetHabitDayRequest;
import com.personalos.habit.service.HabitService;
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
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/habits")
@RequiredArgsConstructor
@Tag(name = "Habits", description = "Recurring daily habits, schedules, auto-completion, and streaks")
@SecurityRequirement(name = "sessionCookie")
public class HabitController {

    private final HabitService habitService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "listHabits",
            summary = "List habits with their days and streaks"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Habits, oldest first"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<HabitResponse>> listHabits(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "First day, at most 31 days before `to`", required = true)
            @RequestParam("from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "Last day", required = true)
            @RequestParam("to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(habitService.listHabits(currentUser.userId(), from, to));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createHabit",
            summary = "Create a habit that starts today",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Habit created"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<HabitResponse> createHabit(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody SaveHabitRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(habitService.createHabit(currentUser.userId(), request));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateHabit",
            summary = "Replace the details of a habit; earlier days keep the schedule they had",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Habit updated"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Habit not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<HabitResponse> updateHabit(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") UUID id,
            @Valid @RequestBody SaveHabitRequest request
    ) {
        return ResponseEntity.ok(habitService.updateHabit(currentUser.userId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(
            operationId = "deleteHabit",
            summary = "Delete a habit with its history",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Habit deleted"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Habit not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> deleteHabit(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") UUID id
    ) {
        habitService.deleteHabit(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(value = "/{id}/days/{date}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "setHabitDay",
            summary = "Mark one day of a habit as done or skipped",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Habit with its changed streak; `days` holds only this day"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Habit not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<HabitResponse> setHabitDay(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") UUID id,
            @PathVariable("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Valid @RequestBody SetHabitDayRequest request
    ) {
        return ResponseEntity.ok(habitService.setHabitDay(currentUser.userId(), id, date, request));
    }

    @DeleteMapping(value = "/{id}/days/{date}", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "clearHabitDay",
            summary = "Clear the mark of one day",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Habit with its changed streak; `days` holds only this day"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Habit not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<HabitResponse> clearHabitDay(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable("id") UUID id,
            @PathVariable("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(habitService.clearHabitDay(currentUser.userId(), id, date));
    }
}
