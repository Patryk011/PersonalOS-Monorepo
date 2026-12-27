package com.personalos.fitness.service;

import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.model.PlanItemStatus;
import com.personalos.dashboard.dto.DashboardFitnessSummary;
import com.personalos.fitness.dto.CreateExerciseRequest;
import com.personalos.fitness.dto.CreateWorkoutRequest;
import com.personalos.fitness.dto.DeloadWeekRequest;
import com.personalos.fitness.dto.ExercisePlannedPoint;
import com.personalos.fitness.dto.ExerciseProgressPoint;
import com.personalos.fitness.dto.ExerciseProgressResponse;
import com.personalos.fitness.dto.ExerciseResponse;
import com.personalos.fitness.dto.FinishWorkoutRequest;
import com.personalos.fitness.dto.FitnessDayScheduleResponse;
import com.personalos.fitness.dto.FitnessOverviewResponse;
import com.personalos.fitness.dto.MovePlannedWorkoutRequest;
import com.personalos.fitness.dto.PlannedExerciseDto;
import com.personalos.fitness.dto.SaveWeeklyPlanRequest;
import com.personalos.fitness.dto.UpdateWorkoutRequest;
import com.personalos.fitness.dto.WeeklyPlanDayDto;
import com.personalos.fitness.dto.WorkoutResponse;
import com.personalos.fitness.dto.WorkoutSetInput;
import com.personalos.fitness.dto.WorkoutSetResponse;
import com.personalos.fitness.model.ExerciseEntity;
import com.personalos.fitness.model.FitnessDeloadWeekEntity;
import com.personalos.fitness.model.FitnessScheduleOverrideEntity;
import com.personalos.fitness.model.FitnessWeeklyPlanEntity;
import com.personalos.fitness.model.FitnessWeeklyPlanExerciseEntity;
import com.personalos.fitness.model.WorkoutEntity;
import com.personalos.fitness.model.WorkoutKind;
import com.personalos.fitness.model.WorkoutSetEntity;
import com.personalos.fitness.model.WorkoutStatus;
import com.personalos.fitness.repository.ExerciseRepository;
import com.personalos.fitness.repository.FitnessDeloadWeekRepository;
import com.personalos.fitness.repository.FitnessScheduleOverrideRepository;
import com.personalos.fitness.repository.FitnessWeeklyPlanRepository;
import com.personalos.fitness.repository.WorkoutRepository;
import com.personalos.fitness.repository.WorkoutSetRepository;
import com.personalos.planner.service.PlanItemService;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FitnessServiceImpl implements FitnessService {

    private static final long MAX_HISTORY_DAYS = 186;
    private static final int DEFAULT_DELOAD_PERCENT = 60;
    private static final BigDecimal WEIGHT_ROUNDING_STEP = new BigDecimal("2.5");
    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");

    private final ExerciseRepository exerciseRepository;
    private final WorkoutRepository workoutRepository;
    private final WorkoutSetRepository workoutSetRepository;
    private final FitnessWeeklyPlanRepository weeklyPlanRepository;
    private final FitnessScheduleOverrideRepository scheduleOverrideRepository;
    private final FitnessDeloadWeekRepository deloadWeekRepository;
    private final PlanItemService planItemService;
    private final AccountService accountService;
    private final PlatformTransactionManager transactionManager;
    private final Clock clock;

    @Override
    public FitnessOverviewResponse getOverview(UUID userId, LocalDate requestedDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate effectiveDate = requestedDate != null
                ? requestedDate
                : now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        LocalDate weekFrom = resolveWeekStart(effectiveDate, settings.weekStartsOn());
        LocalDate weekTo = weekFrom.plusDays(6);

        Optional<FitnessDeloadWeekEntity> deload = deloadWeekRepository.findByUserIdAndWeekStartDate(userId, weekFrom);
        boolean isDeload = deload.isPresent();
        int loadPercent = deload.map(FitnessDeloadWeekEntity::getLoadPercent).orElse(100);

        List<PlanVersion> planVersionsDesc = loadPlanVersionsUpTo(userId, weekTo);
        Map<LocalDate, FitnessScheduleOverrideEntity> overridesByDate = scheduleOverrideRepository
                .findByUserIdAndOverrideDateBetween(userId, weekFrom, weekTo)
                .stream()
                .collect(Collectors.toMap(FitnessScheduleOverrideEntity::getOverrideDate, o -> o, (a, b) -> a));

        List<WorkoutEntity> weekWorkouts = workoutRepository
                .findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(userId, weekFrom, weekTo);
        Map<LocalDate, List<WorkoutEntity>> workoutsByDate = weekWorkouts.stream()
                .collect(Collectors.groupingBy(WorkoutEntity::getWorkoutDate));

        List<FitnessDayScheduleResponse> schedule = new ArrayList<>(7);
        DashboardFitnessSummary todaySummary = DashboardFitnessSummary.empty();
        int plannedCount = 0;
        int completedCount = 0;

        for (LocalDate cursor = weekFrom; !cursor.isAfter(weekTo); cursor = cursor.plusDays(1)) {
            ResolvedPlanDay planDay = resolveEffectivePlanDay(planVersionsDesc, overridesByDate.get(cursor), cursor);
            List<WorkoutEntity> dayWorkouts = workoutsByDate.getOrDefault(cursor, List.of());
            DashboardFitnessSummary daySummary = buildDaySummary(planDay, dayWorkouts, isDeload);
            List<PlannedExerciseDto> plannedExercises = planDay != null && !planDay.recoveryDay() && planDay.workoutTitle() != null
                    ? toPlannedExerciseDtos(planDay.exercises(), isDeload ? loadPercent : null)
                    : List.of();

            schedule.add(new FitnessDayScheduleResponse(cursor, daySummary, plannedExercises));
            if (cursor.equals(effectiveDate)) {
                todaySummary = daySummary;
            }
            if (planDay != null && !planDay.recoveryDay() && planDay.workoutTitle() != null) {
                plannedCount++;
            }
            completedCount += (int) dayWorkouts.stream()
                    .filter(w -> w.getStatus() == WorkoutStatus.COMPLETED)
                    .count();
        }

        UUID activeWorkoutId = workoutRepository
                .findFirstByUserIdAndStatusOrderByStartedAtDesc(userId, WorkoutStatus.IN_PROGRESS)
                .map(WorkoutEntity::getId)
                .orElse(null);

        List<WorkoutResponse> recent = workoutRepository
                .findTop10WithSetsByUserIdAndStatusOrderByWorkoutDateDescStartedAtDesc(userId, WorkoutStatus.COMPLETED)
                .stream()
                .map(w -> toWorkoutResponse(userId, w, false))
                .toList();

        return new FitnessOverviewResponse(
                effectiveDate,
                activeWorkoutId,
                todaySummary,
                weekFrom,
                weekTo,
                isDeload,
                loadPercent,
                plannedCount,
                completedCount,
                schedule,
                recent
        );
    }

    @Override
    public DashboardFitnessSummary getDailySummary(UUID userId, LocalDate date) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate weekStart = resolveWeekStart(date, settings.weekStartsOn());
        boolean isDeload = deloadWeekRepository.findByUserIdAndWeekStartDate(userId, weekStart).isPresent();

        FitnessScheduleOverrideEntity override = scheduleOverrideRepository
                .findByUserIdAndOverrideDate(userId, date)
                .orElse(null);
        ResolvedPlanDay planDay = resolveEffectivePlanDay(loadPlanVersionsUpTo(userId, date), override, date);

        List<WorkoutEntity> dayWorkouts = workoutRepository
                .findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(userId, date, date);

        return buildDaySummary(planDay, dayWorkouts, isDeload);
    }

    @Override
    public List<ExerciseResponse> listExercises(UUID userId) {
        return exerciseRepository.findByUserIdOrderByNameAsc(userId).stream()
                .map(this::toExerciseResponse)
                .toList();
    }

    @Override
    @Transactional
    public ExerciseResponse createExercise(UUID userId, CreateExerciseRequest request) {
        String trimmed = request.name().trim();
        if (exerciseRepository.findByUserIdAndNameIgnoreCase(userId, trimmed).isPresent()) {
            throw new ConflictException("EXERCISE_ALREADY_EXISTS", "An exercise with this name already exists");
        }
        ExerciseEntity entity = new ExerciseEntity(
                UUID.randomUUID(),
                userId,
                trimmed,
                request.bodyweight(),
                clock.instant()
        );
        return toExerciseResponse(exerciseRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteExercise(UUID userId, UUID exerciseId) {
        ExerciseEntity entity = exerciseRepository.findByIdAndUserId(exerciseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found"));
        exerciseRepository.delete(entity);
    }

    @Override
    public List<WorkoutSetResponse> getLastSetsForExercise(UUID userId, UUID exerciseId) {
        ExerciseEntity exercise = exerciseRepository.findByIdAndUserId(exerciseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found"));
        List<WorkoutSetEntity> recentSets = workoutSetRepository.findRecentCompletedSetsForExercise(
                userId, WorkoutStatus.COMPLETED, exercise.getId(), exercise.getName()
        );
        if (recentSets.isEmpty()) {
            return List.of();
        }
        UUID lastWorkoutId = recentSets.getFirst().getWorkout().getId();
        return recentSets.stream()
                .filter(s -> s.getWorkout().getId().equals(lastWorkoutId))
                .map(s -> new WorkoutSetResponse(
                        s.getId(),
                        s.getClientId(),
                        s.getExerciseId(),
                        s.getExerciseName(),
                        s.getSetNumber(),
                        s.getReps(),
                        s.getWeightKg(),
                        s.isBodyweight(),
                        s.isCompleted(),
                        s.getWeightKg(),
                        s.getReps()
                ))
                .toList();
    }

    @Override
    public ExerciseProgressResponse getExerciseProgress(UUID userId, UUID exerciseId, int limit) {
        ExerciseEntity exercise = exerciseRepository.findByIdAndUserId(exerciseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found"));
        int effectiveLimit = Math.max(1, Math.min(limit, 52));

        List<WorkoutSetEntity> recentSets = workoutSetRepository.findRecentCompletedSetsForExercise(
                userId, WorkoutStatus.COMPLETED, exercise.getId(), exercise.getName()
        );

        Map<UUID, List<WorkoutSetEntity>> setsByWorkoutDesc = new LinkedHashMap<>();
        for (WorkoutSetEntity set : recentSets) {
            UUID workoutId = set.getWorkout().getId();
            if (!setsByWorkoutDesc.containsKey(workoutId) && setsByWorkoutDesc.size() >= effectiveLimit) {
                continue;
            }
            setsByWorkoutDesc.computeIfAbsent(workoutId, k -> new ArrayList<>()).add(set);
        }

        List<ExerciseProgressPoint> points = new ArrayList<>(setsByWorkoutDesc.size());
        for (List<WorkoutSetEntity> workoutSets : setsByWorkoutDesc.values()) {
            WorkoutEntity workout = workoutSets.getFirst().getWorkout();
            BigDecimal maxWeight = null;
            int repsAtMax = 0;
            int totalReps = 0;
            BigDecimal volume = BigDecimal.ZERO;

            for (WorkoutSetEntity s : workoutSets) {
                totalReps += s.getReps();
                if (!s.isBodyweight() && s.getWeightKg() != null) {
                    volume = volume.add(s.getWeightKg().multiply(BigDecimal.valueOf(s.getReps())));
                    if (maxWeight == null || s.getWeightKg().compareTo(maxWeight) > 0
                            || (s.getWeightKg().compareTo(maxWeight) == 0 && s.getReps() > repsAtMax)) {
                        maxWeight = s.getWeightKg();
                        repsAtMax = s.getReps();
                    }
                } else if (maxWeight == null && s.getReps() > repsAtMax) {
                    repsAtMax = s.getReps();
                }
            }

            points.add(new ExerciseProgressPoint(
                    workout.getId(),
                    workout.getWorkoutDate(),
                    maxWeight != null ? maxWeight.setScale(2, RoundingMode.HALF_UP) : null,
                    repsAtMax,
                    workoutSets.size(),
                    totalReps,
                    volume.setScale(2, RoundingMode.HALF_UP)
            ));
        }
        Collections.reverse(points);
        ExercisePlannedPoint plannedToday = computePlannedPointForToday(userId, exercise, points);
        return new ExerciseProgressResponse(exercise.getId(), exercise.getName(), exercise.isBodyweight(), points, plannedToday);
    }

    private ExercisePlannedPoint computePlannedPointForToday(
            UUID userId,
            ExerciseEntity exercise,
            List<ExerciseProgressPoint> completedPoints
    ) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();

        boolean alreadyDoneToday = completedPoints.stream().anyMatch(p -> today.equals(p.date()));
        if (alreadyDoneToday) {
            return null;
        }

        FitnessScheduleOverrideEntity override = scheduleOverrideRepository
                .findByUserIdAndOverrideDate(userId, today)
                .orElse(null);
        ResolvedPlanDay planDay = resolveEffectivePlanDay(loadPlanVersionsUpTo(userId, today), override, today);
        if (planDay == null || planDay.recoveryDay() || planDay.workoutTitle() == null || planDay.exercises().isEmpty()) {
            return null;
        }

        FitnessWeeklyPlanExerciseEntity matched = planDay.exercises().stream()
                .filter(e -> (e.getExerciseId() != null && e.getExerciseId().equals(exercise.getId()))
                        || e.getExerciseName().equalsIgnoreCase(exercise.getName()))
                .findFirst()
                .orElse(null);
        if (matched == null) {
            return null;
        }

        LocalDate weekStart = resolveWeekStart(today, settings.weekStartsOn());
        Integer loadPercent = deloadWeekRepository.findByUserIdAndWeekStartDate(userId, weekStart)
                .map(FitnessDeloadWeekEntity::getLoadPercent)
                .orElse(null);

        boolean isBodyweight = matched.isBodyweight() || exercise.isBodyweight();
        BigDecimal weightKg = isBodyweight
                ? null
                : scaleDeloadWeight(matched.getWeightKg(), loadPercent);
        int totalSets = matched.getSetsCount();
        int reps = matched.getReps();
        int totalReps = totalSets * reps;
        BigDecimal volume = (weightKg != null)
                ? weightKg.multiply(BigDecimal.valueOf(totalReps)).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        return new ExercisePlannedPoint(
                today,
                weightKg != null ? weightKg.setScale(2, RoundingMode.HALF_UP) : null,
                reps,
                totalSets,
                totalReps,
                volume
        );
    }

    @Override
    public List<WorkoutResponse> listWorkouts(UUID userId, LocalDate from, LocalDate to) {
        Instant now = clock.instant();
        LocalDate today = now.atZone(ZoneId.of(accountService.getSettings(userId).timezone())).toLocalDate();
        LocalDate effectiveTo = to != null ? to : today;
        LocalDate effectiveFrom = from != null ? from : effectiveTo.minusDays(30);

        if (effectiveTo.isBefore(effectiveFrom)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        if (ChronoUnit.DAYS.between(effectiveFrom, effectiveTo) + 1 > MAX_HISTORY_DAYS) {
            throw new InvalidRequestException("DATE_RANGE_TOO_LARGE", "Date range cannot exceed " + MAX_HISTORY_DAYS + " days");
        }

        return workoutRepository
                .findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(userId, effectiveFrom, effectiveTo)
                .stream()
                .map(w -> toWorkoutResponse(userId, w, false))
                .toList();
    }

    @Override
    public WorkoutResponse getWorkout(UUID userId, UUID workoutId) {
        WorkoutEntity entity = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
        return toWorkoutResponse(userId, entity, true);
    }

    @Override
    @Transactional
    public WorkoutResponse createWorkout(UUID userId, CreateWorkoutRequest request) {
        Instant now = clock.instant();
        if (request.clientId() != null) {
            Optional<WorkoutEntity> existing = workoutRepository.findWithSetsByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                return toWorkoutResponse(userId, existing.get(), true);
            }
        }

        if (request.planItemId() != null && planItemService.findById(userId, request.planItemId()).isEmpty()) {
            throw new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found");
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate workoutDate = request.date() != null
                ? request.date()
                : now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        boolean isCompleted = Boolean.TRUE.equals(request.completed());
        WorkoutStatus status = isCompleted ? WorkoutStatus.COMPLETED : WorkoutStatus.IN_PROGRESS;
        Instant startedAt = now;
        Instant endedAt = null;
        int duration = 0;
        if (isCompleted) {
            duration = request.durationSeconds() != null ? request.durationSeconds() : 0;
            if (request.startTime() != null) {
                ZoneId zone = ZoneId.of(settings.timezone());
                startedAt = workoutDate.atTime(LocalTime.parse(request.startTime(), HH_MM)).atZone(zone).toInstant();
                endedAt = startedAt.plusSeconds(duration);
            } else {
                endedAt = now;
            }
        }
        WorkoutEntity entity = new WorkoutEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                request.title().trim(),
                request.kind(),
                status,
                workoutDate,
                startedAt,
                now
        );
        entity.setPlanItemId(request.planItemId());
        entity.setDistanceMeters(request.distanceMeters());
        entity.setNote(trimToNull(request.note()));
        if (isCompleted) {
            entity.setDurationSeconds(duration);
            entity.setEndedAt(endedAt);
        }

        if (request.sets() != null && !request.sets().isEmpty()) {
            int order = 0;
            for (WorkoutSetInput input : request.sets()) {
                entity.addSet(buildSetEntity(userId, input, order++));
            }
        } else if (request.repeatFromWorkoutId() != null) {
            WorkoutEntity source = workoutRepository.findWithSetsByIdAndUserId(request.repeatFromWorkoutId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Source workout not found"));
            Map<LocalDate, Integer> deloadByWeekStart = loadDeloadPercentByWeekStart(userId);
            boolean sourceInDeload = deloadByWeekStart.containsKey(
                    resolveWeekStart(source.getWorkoutDate(), settings.weekStartsOn())
            );
            Integer targetLoadPercent = sourceInDeload
                    ? null
                    : deloadByWeekStart.get(resolveWeekStart(workoutDate, settings.weekStartsOn()));
            copySetsFromTemplate(entity, source, targetLoadPercent);
        } else if (Boolean.TRUE.equals(request.repeatLastByTitle())) {
            Map<LocalDate, Integer> deloadByWeekStart = loadDeloadPercentByWeekStart(userId);
            Integer targetLoadPercent = deloadByWeekStart.get(resolveWeekStart(workoutDate, settings.weekStartsOn()));
            workoutRepository
                    .findWithSetsByUserIdAndTitleIgnoreCaseAndStatusOrderByWorkoutDateDescStartedAtDesc(
                            userId, request.title().trim(), WorkoutStatus.COMPLETED
                    )
                    .stream()
                    .filter(candidate -> !deloadByWeekStart.containsKey(
                            resolveWeekStart(candidate.getWorkoutDate(), settings.weekStartsOn())
                    ))
                    .findFirst()
                    .ifPresent(source -> copySetsFromTemplate(entity, source, targetLoadPercent));
        }

        WorkoutEntity saved = workoutRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toWorkoutResponse(userId, saved, true);
    }

    @Override
    @Transactional
    public WorkoutResponse updateWorkout(UUID userId, UUID workoutId, UpdateWorkoutRequest request) {
        WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));

        if (request.title() != null) {
            String trimmed = request.title().trim();
            if (trimmed.isEmpty()) {
                throw new InvalidRequestException("INVALID_TITLE", "Workout title must not be blank");
            }
            workout.setTitle(trimmed);
        }
        if (request.date() != null) {
            workout.setWorkoutDate(request.date());
        }
        if (request.durationSeconds() != null) {
            workout.setDurationSeconds(request.durationSeconds());
        }
        if (Boolean.TRUE.equals(request.clearDistance())) {
            workout.setDistanceMeters(null);
        } else if (request.distanceMeters() != null) {
            workout.setDistanceMeters(request.distanceMeters());
        }
        if (request.note() != null) {
            workout.setNote(trimToNull(request.note()));
        }
        workout.setUpdatedAt(clock.instant());

        WorkoutEntity saved = workoutRepository.saveAndFlush(workout);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toWorkoutResponse(userId, saved, true);
    }

    @Override
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public WorkoutResponse addSet(UUID userId, UUID workoutId, WorkoutSetInput input) {
        TransactionTemplate writeTx = new TransactionTemplate(transactionManager);
        writeTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        TransactionTemplate readTx = new TransactionTemplate(transactionManager);
        readTx.setReadOnly(true);

        for (int attempt = 0; attempt < 3; attempt++) {
            try {
                writeTx.executeWithoutResult(status -> {
                    WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                            .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
                    if (input.clientId() != null) {
                        boolean alreadyExists = workout.getSets().stream()
                                .anyMatch(s -> input.clientId().equals(s.getClientId()));
                        if (alreadyExists) {
                            return;
                        }
                    }
                    int nextOrder = workout.getSets().size();
                    workout.addSet(buildSetEntity(userId, input, nextOrder));
                    workout.setUpdatedAt(clock.instant());
                    workoutRepository.saveAndFlush(workout);
                });
                return readTx.execute(status -> getWorkout(userId, workoutId));
            } catch (DataIntegrityViolationException | OptimisticLockingFailureException ex) {
                if (input.clientId() != null
                        && Boolean.TRUE.equals(readTx.execute(status ->
                                workoutSetRepository.existsByWorkoutIdAndClientId(workoutId, input.clientId())))) {
                    return readTx.execute(status -> getWorkout(userId, workoutId));
                }
                if (ex instanceof OptimisticLockingFailureException && attempt < 2) {
                    continue;
                }
                throw ex;
            }
        }
        return readTx.execute(status -> getWorkout(userId, workoutId));
    }

    @Override
    @Transactional
    public WorkoutResponse updateSet(UUID userId, UUID workoutId, UUID setId, WorkoutSetInput input) {
        WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
        WorkoutSetEntity set = workout.getSets().stream()
                .filter(s -> s.getId().equals(setId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_SET_NOT_FOUND", "Workout set not found"));

        if (input.exerciseId() != null && exerciseRepository.findByIdAndUserId(input.exerciseId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found");
        }
        boolean isBodyweight = Boolean.TRUE.equals(input.bodyweight());
        boolean isCompleted = input.completed() == null || input.completed();
        set.setExerciseId(input.exerciseId());
        set.setExerciseName(input.exerciseName().trim());
        set.setSetNumber(input.setNumber());
        set.setReps(input.reps());
        set.setWeightKg(isBodyweight ? null : input.weightKg());
        set.setBodyweight(isBodyweight);
        set.setCompleted(isCompleted);
        workout.setUpdatedAt(clock.instant());

        return toWorkoutResponse(userId, workoutRepository.save(workout), true);
    }

    @Override
    @Transactional
    public WorkoutResponse deleteSet(UUID userId, UUID workoutId, UUID setId) {
        WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
        boolean removed = workout.getSets().removeIf(s -> s.getId().equals(setId));
        if (!removed) {
            throw new ResourceNotFoundException("WORKOUT_SET_NOT_FOUND", "Workout set not found");
        }
        workout.setUpdatedAt(clock.instant());
        return toWorkoutResponse(userId, workoutRepository.save(workout), true);
    }

    @Override
    @Transactional
    public WorkoutResponse finishWorkout(UUID userId, UUID workoutId, FinishWorkoutRequest request) {
        WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
        Instant now = clock.instant();

        int computedDuration = (int) Math.max(0, Duration.between(workout.getStartedAt(), now).getSeconds());
        int duration = request != null && request.durationSeconds() != null
                ? request.durationSeconds()
                : computedDuration;

        workout.setStatus(WorkoutStatus.COMPLETED);
        workout.setEndedAt(now);
        workout.setDurationSeconds(duration);
        if (request != null && request.distanceMeters() != null) {
            workout.setDistanceMeters(request.distanceMeters());
        }
        if (request != null && request.note() != null) {
            workout.setNote(trimToNull(request.note()));
        }
        workout.setUpdatedAt(now);

        WorkoutEntity saved = workoutRepository.saveAndFlush(workout);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toWorkoutResponse(userId, saved, false);
    }

    @Override
    @Transactional
    public void deleteWorkout(UUID userId, UUID workoutId) {
        WorkoutEntity workout = workoutRepository.findWithSetsByIdAndUserId(workoutId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKOUT_NOT_FOUND", "Workout not found"));
        UUID linkedPlanItemId = workout.getPlanItemId();
        workoutRepository.delete(workout);
        workoutRepository.flush();
        recalculateLinkedPlanItem(userId, linkedPlanItemId);
    }

    @Override
    public List<WeeklyPlanDayDto> getWeeklyPlan(UUID userId) {
        Optional<LocalDate> latestEffectiveFrom = weeklyPlanRepository
                .findFirstByUserIdOrderByEffectiveFromDesc(userId)
                .map(FitnessWeeklyPlanEntity::getEffectiveFrom);
        if (latestEffectiveFrom.isEmpty()) {
            return List.of();
        }
        return weeklyPlanRepository
                .findByUserIdAndEffectiveFromOrderByDayOfWeekAsc(userId, latestEffectiveFrom.get())
                .stream()
                .filter(FitnessWeeklyPlanEntity::isConfigured)
                .map(p -> new WeeklyPlanDayDto(
                        (int) p.getDayOfWeek(),
                        p.getWorkoutTitle(),
                        p.getKind(),
                        p.getPlannedTime(),
                        p.isRecoveryDay(),
                        toPlannedExerciseDtos(p.getExercises(), null)
                ))
                .toList();
    }

    @Override
    @Transactional
    public List<WeeklyPlanDayDto> saveWeeklyPlan(UUID userId, SaveWeeklyPlanRequest request) {
        Map<Integer, WeeklyPlanDayDto> byDow = new HashMap<>();
        for (WeeklyPlanDayDto day : request.days()) {
            if (byDow.put(day.dayOfWeek(), day) != null) {
                throw new InvalidRequestException("DUPLICATE_WEEKDAY", "Duplicate dayOfWeek in weekly plan");
            }
            if (!day.recoveryDay() && day.exercises() != null) {
                for (PlannedExerciseDto ex : day.exercises()) {
                    if (ex.exerciseId() != null && exerciseRepository.findByIdAndUserId(ex.exerciseId(), userId).isEmpty()) {
                        throw new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found");
                    }
                }
            }
        }

        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate effectiveFrom = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        weeklyPlanRepository.deleteByUserIdAndEffectiveFrom(userId, effectiveFrom);
        weeklyPlanRepository.flush();

        List<FitnessWeeklyPlanEntity> entities = new ArrayList<>(7);
        for (int dow = 1; dow <= 7; dow++) {
            WeeklyPlanDayDto day = byDow.get(dow);
            if (day != null) {
                FitnessWeeklyPlanEntity planEntity = new FitnessWeeklyPlanEntity(
                        UUID.randomUUID(),
                        userId,
                        effectiveFrom,
                        (short) dow,
                        day.recoveryDay() ? null : trimToNull(day.workoutTitle()),
                        day.kind(),
                        day.recoveryDay() ? null : day.plannedTime(),
                        day.recoveryDay(),
                        now
                );
                if (!day.recoveryDay() && day.exercises() != null) {
                    int order = 0;
                    for (PlannedExerciseDto ex : day.exercises()) {
                        boolean isBw = Boolean.TRUE.equals(ex.bodyweight());
                        planEntity.addExercise(new FitnessWeeklyPlanExerciseEntity(
                                UUID.randomUUID(),
                                ex.exerciseId(),
                                ex.exerciseName().trim(),
                                ex.sets(),
                                ex.reps(),
                                isBw ? null : ex.weightKg(),
                                isBw,
                                order++
                        ));
                    }
                }
                entities.add(planEntity);
            } else {
                entities.add(new FitnessWeeklyPlanEntity(
                        UUID.randomUUID(),
                        userId,
                        effectiveFrom,
                        (short) dow,
                        null,
                        WorkoutKind.STRENGTH,
                        null,
                        false,
                        now
                ));
            }
        }
        weeklyPlanRepository.saveAll(entities);
        return getWeeklyPlan(userId);
    }

    private record PlanVersion(LocalDate effectiveFrom, Map<Integer, FitnessWeeklyPlanEntity> byDow) {}

    private List<PlanVersion> loadPlanVersionsUpTo(UUID userId, LocalDate upToDate) {
        List<FitnessWeeklyPlanEntity> rows = weeklyPlanRepository
                .findByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescDayOfWeekAsc(userId, upToDate);
        Map<LocalDate, Map<Integer, FitnessWeeklyPlanEntity>> grouped = new LinkedHashMap<>();
        for (FitnessWeeklyPlanEntity row : rows) {
            grouped.computeIfAbsent(row.getEffectiveFrom(), k -> new HashMap<>())
                    .put((int) row.getDayOfWeek(), row);
        }
        return grouped.entrySet().stream()
                .map(e -> new PlanVersion(e.getKey(), e.getValue()))
                .toList();
    }

    private FitnessWeeklyPlanEntity resolvePlanDay(List<PlanVersion> versionsDesc, LocalDate date) {
        int dow = date.getDayOfWeek().getValue();
        for (PlanVersion version : versionsDesc) {
            if (!version.effectiveFrom().isAfter(date)) {
                return version.byDow().get(dow);
            }
        }
        return null;
    }

    @Override
    @Transactional
    public void markDeloadWeek(UUID userId, DeloadWeekRequest request) {
        int loadPercent = request.loadPercent() != null ? request.loadPercent() : DEFAULT_DELOAD_PERCENT;
        FitnessDeloadWeekEntity entity = deloadWeekRepository
                .findByUserIdAndWeekStartDate(userId, request.weekStartDate())
                .orElseGet(() -> new FitnessDeloadWeekEntity(
                        UUID.randomUUID(),
                        userId,
                        request.weekStartDate(),
                        loadPercent,
                        clock.instant()
                ));
        entity.setLoadPercent(loadPercent);
        deloadWeekRepository.save(entity);
    }

    @Override
    @Transactional
    public void unmarkDeloadWeek(UUID userId, LocalDate weekStartDate) {
        deloadWeekRepository.deleteByUserIdAndWeekStartDate(userId, weekStartDate);
    }

    @Override
    @Transactional
    public FitnessDayScheduleResponse movePlannedWorkout(UUID userId, MovePlannedWorkoutRequest request) {
        LocalDate fromDate = request.fromDate();
        LocalDate toDate = request.toDate();
        Instant now = clock.instant();

        LocalDate maxDate = fromDate.isAfter(toDate) ? fromDate : toDate;
        List<PlanVersion> planVersionsDesc = loadPlanVersionsUpTo(userId, maxDate);

        FitnessScheduleOverrideEntity fromOverride = scheduleOverrideRepository
                .findByUserIdAndOverrideDate(userId, fromDate)
                .orElse(null);
        ResolvedPlanDay source = resolveEffectivePlanDay(planVersionsDesc, fromOverride, fromDate);
        if (source == null || source.recoveryDay() || source.workoutTitle() == null) {
            throw new ResourceNotFoundException("PLANNED_WORKOUT_NOT_FOUND", "No planned workout on fromDate");
        }

        if (!workoutRepository.findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(
                userId, fromDate, fromDate).isEmpty()) {
            throw new ConflictException("WORKOUT_ALREADY_STARTED", "Cannot move a workout that has already been started or completed");
        }

        if (!fromDate.equals(toDate)) {
            FitnessScheduleOverrideEntity toOverride = scheduleOverrideRepository
                    .findByUserIdAndOverrideDate(userId, toDate)
                    .orElse(null);
            ResolvedPlanDay target = resolveEffectivePlanDay(planVersionsDesc, toOverride, toDate);
            if ((target != null && !target.recoveryDay() && target.workoutTitle() != null)
                    || !workoutRepository.findWithSetsByUserIdAndWorkoutDateBetweenOrderByWorkoutDateDescStartedAtDesc(
                            userId, toDate, toDate).isEmpty()) {
                throw new ConflictException("TARGET_DATE_HAS_WORKOUT", "Target date already has a planned or logged workout");
            }

            saveScheduleOverride(userId, fromDate, null, WorkoutKind.STRENGTH, null, true, null, now);
        }

        String effectiveTime = request.plannedTime() != null ? request.plannedTime() : source.plannedTime();
        saveScheduleOverride(
                userId,
                toDate,
                source.workoutTitle(),
                source.kind(),
                effectiveTime,
                false,
                source.sourceDayOfWeek(),
                now
        );

        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate toWeekStart = resolveWeekStart(toDate, settings.weekStartsOn());
        Integer loadPercent = deloadWeekRepository.findByUserIdAndWeekStartDate(userId, toWeekStart)
                .map(FitnessDeloadWeekEntity::getLoadPercent)
                .orElse(null);
        List<PlannedExerciseDto> movedExercises = toPlannedExerciseDtos(source.exercises(), loadPercent);

        return new FitnessDayScheduleResponse(toDate, getDailySummary(userId, toDate), movedExercises);
    }

    @Override
    @Transactional
    public void clearScheduleOverride(UUID userId, LocalDate date) {
        scheduleOverrideRepository.deleteByUserIdAndOverrideDate(userId, date);
    }

    @Override
    public Set<LocalDate> getPlannedWorkoutDatesInRange(UUID userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            return Set.of();
        }
        List<PlanVersion> planVersionsDesc = loadPlanVersionsUpTo(userId, to);
        Map<LocalDate, FitnessScheduleOverrideEntity> overridesByDate = scheduleOverrideRepository
                .findByUserIdAndOverrideDateBetween(userId, from, to)
                .stream()
                .collect(Collectors.toMap(FitnessScheduleOverrideEntity::getOverrideDate, o -> o, (a, b) -> a));

        Set<LocalDate> plannedDates = new HashSet<>();
        for (LocalDate cursor = from; !cursor.isAfter(to); cursor = cursor.plusDays(1)) {
            ResolvedPlanDay planDay = resolveEffectivePlanDay(planVersionsDesc, overridesByDate.get(cursor), cursor);
            if (planDay != null
                    && !planDay.recoveryDay()
                    && planDay.workoutTitle() != null
                    && !planDay.workoutTitle().isBlank()) {
                plannedDates.add(cursor);
            }
        }
        return plannedDates;
    }

    private void saveScheduleOverride(
            UUID userId,
            LocalDate overrideDate,
            String workoutTitle,
            WorkoutKind kind,
            String plannedTime,
            boolean recoveryDay,
            Short sourceDayOfWeek,
            Instant now
    ) {
        FitnessScheduleOverrideEntity entity = scheduleOverrideRepository
                .findByUserIdAndOverrideDate(userId, overrideDate)
                .orElseGet(() -> new FitnessScheduleOverrideEntity(
                        UUID.randomUUID(),
                        userId,
                        overrideDate,
                        workoutTitle,
                        kind,
                        plannedTime,
                        recoveryDay,
                        sourceDayOfWeek,
                        now
                ));
        entity.setWorkoutTitle(workoutTitle);
        entity.setKind(kind);
        entity.setPlannedTime(plannedTime);
        entity.setRecoveryDay(recoveryDay);
        entity.setSourceDayOfWeek(sourceDayOfWeek);
        entity.setUpdatedAt(now);
        scheduleOverrideRepository.saveAndFlush(entity);
    }

    private record ResolvedPlanDay(
            String workoutTitle,
            WorkoutKind kind,
            String plannedTime,
            boolean recoveryDay,
            Short sourceDayOfWeek,
            List<FitnessWeeklyPlanExerciseEntity> exercises
    ) {}

    private ResolvedPlanDay resolveEffectivePlanDay(
            List<PlanVersion> versionsDesc,
            FitnessScheduleOverrideEntity override,
            LocalDate date
    ) {
        if (override != null) {
            List<FitnessWeeklyPlanExerciseEntity> exercises = List.of();
            if (!override.isRecoveryDay() && override.getWorkoutTitle() != null && override.getSourceDayOfWeek() != null) {
                FitnessWeeklyPlanEntity sourcePlan = resolvePlanDayByDow(versionsDesc, date, override.getSourceDayOfWeek());
                if (sourcePlan != null) {
                    exercises = sourcePlan.getExercises();
                }
            }
            return new ResolvedPlanDay(
                    override.getWorkoutTitle(),
                    override.getKind(),
                    override.getPlannedTime(),
                    override.isRecoveryDay(),
                    override.getSourceDayOfWeek(),
                    exercises
            );
        }
        FitnessWeeklyPlanEntity plan = resolvePlanDay(versionsDesc, date);
        if (plan == null) {
            return null;
        }
        return new ResolvedPlanDay(
                plan.getWorkoutTitle(),
                plan.getKind(),
                plan.getPlannedTime(),
                plan.isRecoveryDay(),
                plan.getDayOfWeek(),
                plan.getExercises()
        );
    }

    private FitnessWeeklyPlanEntity resolvePlanDayByDow(List<PlanVersion> versionsDesc, LocalDate date, int dow) {
        for (PlanVersion version : versionsDesc) {
            if (!version.effectiveFrom().isAfter(date)) {
                return version.byDow().get(dow);
            }
        }
        return null;
    }

    private List<PlannedExerciseDto> toPlannedExerciseDtos(
            List<FitnessWeeklyPlanExerciseEntity> entities,
            Integer loadPercent
    ) {
        if (entities == null || entities.isEmpty()) {
            return List.of();
        }
        return entities.stream()
                .map(e -> {
                    BigDecimal weight = e.isBodyweight()
                            ? null
                            : scaleDeloadWeight(e.getWeightKg(), loadPercent);
                    return new PlannedExerciseDto(
                            e.getExerciseId(),
                            e.getExerciseName(),
                            e.getSetsCount(),
                            e.getReps(),
                            weight != null ? weight.setScale(2, RoundingMode.HALF_UP) : null,
                            e.isBodyweight()
                    );
                })
                .toList();
    }

    private DashboardFitnessSummary buildDaySummary(
            ResolvedPlanDay planDay,
            List<WorkoutEntity> dayWorkouts,
            boolean isDeload
    ) {
        Optional<WorkoutEntity> completed = dayWorkouts.stream()
                .filter(w -> w.getStatus() == WorkoutStatus.COMPLETED)
                .findFirst();
        if (completed.isPresent()) {
            WorkoutEntity w = completed.get();
            return new DashboardFitnessSummary(
                    w.getTitle(),
                    planDay != null ? planDay.plannedTime() : null,
                    PlanItemStatus.DONE,
                    false,
                    isDeload,
                    w.getId()
            );
        }

        Optional<WorkoutEntity> inProgress = dayWorkouts.stream()
                .filter(w -> w.getStatus() == WorkoutStatus.IN_PROGRESS)
                .findFirst();
        if (inProgress.isPresent()) {
            WorkoutEntity w = inProgress.get();
            return new DashboardFitnessSummary(
                    w.getTitle(),
                    planDay != null ? planDay.plannedTime() : null,
                    PlanItemStatus.RUNNING,
                    false,
                    isDeload,
                    null
            );
        }

        if (planDay != null) {
            if (planDay.recoveryDay()) {
                return new DashboardFitnessSummary(null, null, null, true, isDeload, null);
            }
            if (planDay.workoutTitle() != null) {
                return new DashboardFitnessSummary(
                        planDay.workoutTitle(),
                        planDay.plannedTime(),
                        PlanItemStatus.PLANNED,
                        false,
                        isDeload,
                        null
                );
            }
        }
        return new DashboardFitnessSummary(null, null, null, false, isDeload, null);
    }

    private Map<LocalDate, Integer> loadDeloadPercentByWeekStart(UUID userId) {
        Map<LocalDate, Integer> map = new HashMap<>();
        for (FitnessDeloadWeekEntity deload : deloadWeekRepository.findByUserId(userId)) {
            map.put(deload.getWeekStartDate(), deload.getLoadPercent());
        }
        return map;
    }

    private void copySetsFromTemplate(WorkoutEntity target, WorkoutEntity source, Integer loadPercent) {
        int order = 0;
        for (WorkoutSetEntity src : source.getSets()) {
            BigDecimal weight = src.isBodyweight()
                    ? null
                    : scaleDeloadWeight(src.getWeightKg(), loadPercent);
            target.addSet(new WorkoutSetEntity(
                    UUID.randomUUID(),
                    null,
                    src.getExerciseId(),
                    src.getExerciseName(),
                    src.getSetNumber(),
                    src.getReps(),
                    weight,
                    src.isBodyweight(),
                    false,
                    order++
            ));
        }
    }

    private BigDecimal scaleDeloadWeight(BigDecimal weightKg, Integer loadPercent) {
        if (weightKg == null || loadPercent == null || loadPercent >= 100) {
            return weightKg;
        }
        BigDecimal scaled = weightKg
                .multiply(BigDecimal.valueOf(loadPercent))
                .divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
        return scaled.divide(WEIGHT_ROUNDING_STEP, 0, RoundingMode.HALF_UP)
                .multiply(WEIGHT_ROUNDING_STEP)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private WorkoutSetEntity buildSetEntity(UUID userId, WorkoutSetInput input, int sortOrder) {
        if (input.exerciseId() != null && exerciseRepository.findByIdAndUserId(input.exerciseId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("EXERCISE_NOT_FOUND", "Exercise not found");
        }
        boolean isBodyweight = Boolean.TRUE.equals(input.bodyweight());
        boolean isCompleted = input.completed() == null || input.completed();
        return new WorkoutSetEntity(
                UUID.randomUUID(),
                input.clientId(),
                input.exerciseId(),
                input.exerciseName().trim(),
                input.setNumber(),
                input.reps(),
                isBodyweight ? null : input.weightKg(),
                isBodyweight,
                isCompleted,
                sortOrder
        );
    }

    private WorkoutResponse toWorkoutResponse(UUID userId, WorkoutEntity entity, boolean includeLastHints) {
        Map<String, WorkoutSetEntity> lastSetByKey = new HashMap<>();
        if (includeLastHints && !entity.getSets().isEmpty()) {
            Set<String> checked = new HashSet<>();
            for (WorkoutSetEntity set : entity.getSets()) {
                String normalizedName = set.getExerciseName().toLowerCase(Locale.ROOT);
                if (checked.add(normalizedName)) {
                    List<WorkoutSetEntity> history = workoutSetRepository.findRecentCompletedSetsForExercise(
                            userId, WorkoutStatus.COMPLETED, set.getExerciseId(), set.getExerciseName()
                    );
                    history.stream()
                            .filter(h -> !h.getWorkout().getId().equals(entity.getId()))
                            .findFirst()
                            .ifPresent(latest -> {
                                UUID latestWorkoutId = latest.getWorkout().getId();
                                for (WorkoutSetEntity h : history) {
                                    if (h.getWorkout().getId().equals(latestWorkoutId)) {
                                        lastSetByKey.putIfAbsent(normalizedName + "#" + h.getSetNumber(), h);
                                        lastSetByKey.putIfAbsent(normalizedName + "#fallback", h);
                                    }
                                }
                            });
                }
            }
        }

        BigDecimal totalVolume = BigDecimal.ZERO;
        Set<String> distinctExercises = new HashSet<>();
        List<WorkoutSetResponse> sets = new ArrayList<>(entity.getSets().size());
        for (WorkoutSetEntity set : entity.getSets()) {
            String normalizedName = set.getExerciseName().toLowerCase(Locale.ROOT);
            if (set.isCompleted()) {
                distinctExercises.add(normalizedName);
                if (!set.isBodyweight() && set.getWeightKg() != null) {
                    totalVolume = totalVolume.add(set.getWeightKg().multiply(BigDecimal.valueOf(set.getReps())));
                }
            }
            WorkoutSetEntity hint = lastSetByKey.getOrDefault(
                    normalizedName + "#" + set.getSetNumber(),
                    lastSetByKey.get(normalizedName + "#fallback")
            );
            sets.add(new WorkoutSetResponse(
                    set.getId(),
                    set.getClientId(),
                    set.getExerciseId(),
                    set.getExerciseName(),
                    set.getSetNumber(),
                    set.getReps(),
                    set.getWeightKg(),
                    set.isBodyweight(),
                    set.isCompleted(),
                    hint != null ? hint.getWeightKg() : null,
                    hint != null ? hint.getReps() : null
            ));
        }

        return new WorkoutResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getKind(),
                entity.getStatus(),
                entity.getWorkoutDate(),
                entity.getStartedAt(),
                entity.getEndedAt(),
                entity.getDurationSeconds(),
                entity.getDistanceMeters(),
                totalVolume.setScale(2, RoundingMode.HALF_UP),
                distinctExercises.size(),
                entity.getPlanItemId(),
                entity.getNote(),
                sets
        );
    }

    private void recalculateLinkedPlanItem(UUID userId, UUID planItemId) {
        if (planItemId == null || planItemService.findById(userId, planItemId).isEmpty()) {
            return;
        }
        List<WorkoutEntity> workouts = workoutRepository.findByUserIdAndPlanItemId(userId, planItemId);
        boolean hasInProgress = workouts.stream().anyMatch(w -> w.getStatus() == WorkoutStatus.IN_PROGRESS);
        List<WorkoutEntity> completed = workouts.stream()
                .filter(w -> w.getStatus() == WorkoutStatus.COMPLETED)
                .toList();

        Integer totalActual = completed.isEmpty()
                ? null
                : completed.stream().mapToInt(WorkoutEntity::getDurationSeconds).sum();

        PlanItemStatus nextStatus = resolvePlanItemStatus(hasInProgress, !completed.isEmpty());
        planItemService.syncExecutionProgress(userId, planItemId, nextStatus, totalActual);
    }

    private PlanItemStatus resolvePlanItemStatus(boolean hasInProgress, boolean hasCompleted) {
        if (hasInProgress) {
            return PlanItemStatus.RUNNING;
        }
        if (hasCompleted) {
            return PlanItemStatus.DONE;
        }
        return PlanItemStatus.PLANNED;
    }

    private ExerciseResponse toExerciseResponse(ExerciseEntity entity) {
        return new ExerciseResponse(entity.getId(), entity.getName(), entity.isBodyweight());
    }

    private LocalDate resolveWeekStart(LocalDate date, WeekStartDay weekStartDay) {
        DayOfWeek start = weekStartDay == WeekStartDay.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
        return date.with(TemporalAdjusters.previousOrSame(start));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
