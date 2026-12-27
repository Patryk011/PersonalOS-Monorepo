package com.personalos.fitness.service;

import com.personalos.dashboard.dto.DashboardFitnessSummary;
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

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public interface FitnessService {

    FitnessOverviewResponse getOverview(UUID userId, LocalDate requestedDate);

    DashboardFitnessSummary getDailySummary(UUID userId, LocalDate date);

    List<ExerciseResponse> listExercises(UUID userId);

    ExerciseResponse createExercise(UUID userId, CreateExerciseRequest request);

    void deleteExercise(UUID userId, UUID exerciseId);

    List<WorkoutSetResponse> getLastSetsForExercise(UUID userId, UUID exerciseId);

    ExerciseProgressResponse getExerciseProgress(UUID userId, UUID exerciseId, int limit);

    List<WorkoutResponse> listWorkouts(UUID userId, LocalDate from, LocalDate to);

    WorkoutResponse getWorkout(UUID userId, UUID workoutId);

    WorkoutResponse createWorkout(UUID userId, CreateWorkoutRequest request);

    WorkoutResponse updateWorkout(UUID userId, UUID workoutId, UpdateWorkoutRequest request);

    WorkoutResponse addSet(UUID userId, UUID workoutId, WorkoutSetInput input);

    WorkoutResponse updateSet(UUID userId, UUID workoutId, UUID setId, WorkoutSetInput input);

    WorkoutResponse deleteSet(UUID userId, UUID workoutId, UUID setId);

    WorkoutResponse finishWorkout(UUID userId, UUID workoutId, FinishWorkoutRequest request);

    void deleteWorkout(UUID userId, UUID workoutId);

    List<WeeklyPlanDayDto> getWeeklyPlan(UUID userId);

    List<WeeklyPlanDayDto> saveWeeklyPlan(UUID userId, SaveWeeklyPlanRequest request);

    void markDeloadWeek(UUID userId, DeloadWeekRequest request);

    void unmarkDeloadWeek(UUID userId, LocalDate weekStartDate);

    FitnessDayScheduleResponse movePlannedWorkout(UUID userId, MovePlannedWorkoutRequest request);

    void clearScheduleOverride(UUID userId, LocalDate date);

    Set<LocalDate> getPlannedWorkoutDatesInRange(UUID userId, LocalDate from, LocalDate to);
}
