package com.personalos.fitness.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.fitness.dto.CreateExerciseRequest;
import com.personalos.fitness.dto.CreateWorkoutRequest;
import com.personalos.fitness.dto.DeloadWeekRequest;
import com.personalos.fitness.dto.ExerciseProgressResponse;
import com.personalos.fitness.dto.ExerciseResponse;
import com.personalos.fitness.dto.FinishWorkoutRequest;
import com.personalos.fitness.dto.FitnessDayScheduleResponse;
import com.personalos.fitness.dto.FitnessOverviewResponse;
import com.personalos.fitness.dto.MovePlannedWorkoutRequest;
import com.personalos.fitness.dto.SaveWeeklyPlanRequest;
import com.personalos.fitness.dto.UpdateWorkoutRequest;
import com.personalos.fitness.dto.WeeklyPlanDayDto;
import com.personalos.fitness.dto.WorkoutResponse;
import com.personalos.fitness.dto.WorkoutSetInput;
import com.personalos.fitness.dto.WorkoutSetResponse;
import com.personalos.fitness.service.FitnessService;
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
@RequestMapping("/api/v1/fitness")
@RequiredArgsConstructor
@Tag(name = "Fitness", description = "Strength workouts, other activities, sets with last-weight hints, weekly plan, recovery & deload weeks")
@SecurityRequirement(name = "sessionCookie")
public class FitnessController {

    private final FitnessService fitnessService;

    @GetMapping(value = "/summary", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFitnessOverview", summary = "Get Fitness dashboard overview and weekly schedule")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Fitness overview returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FitnessOverviewResponse> getOverview(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(fitnessService.getOverview(currentUser.userId(), date));
    }

    @GetMapping(value = "/exercises", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listExercises", summary = "List user's exercises")
    public ResponseEntity<List<ExerciseResponse>> listExercises(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(fitnessService.listExercises(currentUser.userId()));
    }

    @PostMapping(value = "/exercises", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createExercise",
            summary = "Create an exercise in catalog",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<ExerciseResponse> createExercise(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateExerciseRequest request
    ) {
        ExerciseResponse created = fitnessService.createExercise(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @DeleteMapping("/exercises/{id}")
    @Operation(
            operationId = "deleteExercise",
            summary = "Delete an exercise from catalog",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteExercise(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        fitnessService.deleteExercise(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/exercises/{id}/last-sets", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getLastSetsForExercise", summary = "Get last completed sets for an exercise as weight/rep suggestions")
    public ResponseEntity<List<WorkoutSetResponse>> getLastSetsForExercise(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(fitnessService.getLastSetsForExercise(currentUser.userId(), id));
    }

    @GetMapping(value = "/exercises/{id}/progress", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getExerciseProgress", summary = "Get chronological weight and volume progression for an exercise")
    public ResponseEntity<ExerciseProgressResponse> getExerciseProgress(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @RequestParam(defaultValue = "12") int limit
    ) {
        return ResponseEntity.ok(fitnessService.getExerciseProgress(currentUser.userId(), id, limit));
    }

    @GetMapping(value = "/workouts", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listWorkouts", summary = "List workouts in a date range")
    public ResponseEntity<List<WorkoutResponse>> listWorkouts(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(fitnessService.listWorkouts(currentUser.userId(), from, to));
    }

    @GetMapping(value = "/workouts/{id}", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getWorkout", summary = "Get workout details with sets and last-weight hints")
    public ResponseEntity<WorkoutResponse> getWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(fitnessService.getWorkout(currentUser.userId(), id));
    }

    @PostMapping(value = "/workouts", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createWorkout",
            summary = "Start a workout (optionally repeating a previous workout) or log a completed activity",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> createWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateWorkoutRequest request
    ) {
        WorkoutResponse created = fitnessService.createWorkout(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/workouts/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateWorkout",
            summary = "Update workout metadata (title, date, duration, distance, note)",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> updateWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateWorkoutRequest request
    ) {
        return ResponseEntity.ok(fitnessService.updateWorkout(currentUser.userId(), id, request));
    }

    @PostMapping(value = "/workouts/{id}/sets", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "addWorkoutSet",
            summary = "Add a set to a workout",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> addSet(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody WorkoutSetInput input
    ) {
        return ResponseEntity.ok(fitnessService.addSet(currentUser.userId(), id, input));
    }

    @PatchMapping(value = "/workouts/{id}/sets/{setId}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateWorkoutSet",
            summary = "Update a set inside a workout",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> updateSet(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @PathVariable UUID setId,
            @Valid @RequestBody WorkoutSetInput input
    ) {
        return ResponseEntity.ok(fitnessService.updateSet(currentUser.userId(), id, setId, input));
    }

    @DeleteMapping(value = "/workouts/{id}/sets/{setId}", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "deleteWorkoutSet",
            summary = "Delete a set from a workout",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> deleteSet(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @PathVariable UUID setId
    ) {
        return ResponseEntity.ok(fitnessService.deleteSet(currentUser.userId(), id, setId));
    }

    @PostMapping(value = "/workouts/{id}/finish", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "finishWorkout",
            summary = "Mark an in-progress workout as completed",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<WorkoutResponse> finishWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody(required = false) FinishWorkoutRequest request
    ) {
        return ResponseEntity.ok(fitnessService.finishWorkout(currentUser.userId(), id, request));
    }

    @DeleteMapping("/workouts/{id}")
    @Operation(
            operationId = "deleteWorkout",
            summary = "Delete a workout",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        fitnessService.deleteWorkout(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/weekly-plan", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFitnessWeeklyPlan", summary = "Get recurring weekly training plan")
    public ResponseEntity<List<WeeklyPlanDayDto>> getWeeklyPlan(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(fitnessService.getWeeklyPlan(currentUser.userId()));
    }

    @PutMapping(value = "/weekly-plan", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "saveFitnessWeeklyPlan",
            summary = "Replace recurring weekly training plan",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<List<WeeklyPlanDayDto>> saveWeeklyPlan(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody SaveWeeklyPlanRequest request
    ) {
        return ResponseEntity.ok(fitnessService.saveWeeklyPlan(currentUser.userId(), request));
    }

    @PostMapping(value = "/deload-weeks", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "markDeloadWeek",
            summary = "Mark a week as a deload week",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> markDeloadWeek(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody DeloadWeekRequest request
    ) {
        fitnessService.markDeloadWeek(currentUser.userId(), request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/deload-weeks/{weekStartDate}")
    @Operation(
            operationId = "unmarkDeloadWeek",
            summary = "Remove deload marker from a week",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> unmarkDeloadWeek(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStartDate
    ) {
        fitnessService.unmarkDeloadWeek(currentUser.userId(), weekStartDate);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/schedule/move", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "movePlannedWorkout",
            summary = "Move a single planned workout to another date without changing the recurring weekly plan",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<FitnessDayScheduleResponse> movePlannedWorkout(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody MovePlannedWorkoutRequest request
    ) {
        return ResponseEntity.ok(fitnessService.movePlannedWorkout(currentUser.userId(), request));
    }

    @DeleteMapping("/schedule/overrides/{date}")
    @Operation(
            operationId = "clearFitnessScheduleOverride",
            summary = "Clear a one-off fitness schedule override for a date",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> clearScheduleOverride(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        fitnessService.clearScheduleOverride(currentUser.userId(), date);
        return ResponseEntity.noContent().build();
    }
}
