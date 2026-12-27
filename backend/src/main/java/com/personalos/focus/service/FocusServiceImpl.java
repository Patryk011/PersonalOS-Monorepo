package com.personalos.focus.service;

import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import com.personalos.focus.dto.ActiveFocusSessionResponse;
import com.personalos.focus.dto.FinishFocusSessionRequest;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.dto.FocusDeloadWeekResponse;
import com.personalos.focus.dto.FocusHourStatResponse;
import com.personalos.focus.dto.FocusOverviewResponse;
import com.personalos.focus.dto.FocusProgressionLastWeekResponse;
import com.personalos.focus.dto.FocusProgressionResponse;
import com.personalos.focus.dto.FocusProgressionSuggestionResponse;
import com.personalos.focus.dto.FocusSessionResponse;
import com.personalos.focus.dto.FocusTargetRequest;
import com.personalos.focus.dto.FocusTargetResponse;
import com.personalos.focus.dto.LogManualFocusSessionRequest;
import com.personalos.focus.dto.ScheduleFocusDeloadWeekRequest;
import com.personalos.focus.dto.StartFocusSessionRequest;
import com.personalos.focus.dto.UpdateFocusSessionRequest;
import com.personalos.focus.model.FocusDeloadWeekEntity;
import com.personalos.focus.model.FocusProgressionDecisionEntity;
import com.personalos.focus.model.FocusProgressionDecisionType;
import com.personalos.focus.model.FocusProgressionSuggestionKind;
import com.personalos.focus.model.FocusSessionEntity;
import com.personalos.focus.model.FocusSessionKind;
import com.personalos.focus.model.FocusSessionStatus;
import com.personalos.focus.model.FocusTargetEntity;
import com.personalos.focus.repository.FocusDeloadWeekRepository;
import com.personalos.focus.repository.FocusProgressionDecisionRepository;
import com.personalos.focus.repository.FocusSessionRepository;
import com.personalos.focus.repository.FocusTargetRepository;
import com.personalos.planner.dto.PlanItemResponse;
import com.personalos.planner.dto.TaskResponse;
import com.personalos.planner.service.PlanItemService;
import com.personalos.planner.service.TaskService;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FocusServiceImpl implements FocusService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
    private static final long MAX_HISTORY_DAYS = 93;
    private static final long MAX_STATS_DAYS = 371;
    private static final int RECENT_LIMIT = 10;

    private final FocusSessionRepository sessionRepository;
    private final FocusTargetRepository targetRepository;
    private final FocusDeloadWeekRepository deloadWeekRepository;
    private final FocusProgressionDecisionRepository progressionDecisionRepository;
    private final AccountService accountService;
    private final TaskService taskService;
    private final PlanItemService planItemService;
    private final Clock clock;

    @Override
    public FocusOverviewResponse getOverview(UUID userId, LocalDate requestedDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(settings.timezone());
        LocalDate effectiveDate = requestedDate != null ? requestedDate : now.atZone(zone).toLocalDate();

        DayOfWeek startOfWeek = settings.weekStartsOn() == WeekStartDay.SUNDAY
                ? DayOfWeek.SUNDAY
                : DayOfWeek.MONDAY;
        LocalDate weekFrom = effectiveDate.with(TemporalAdjusters.previousOrSame(startOfWeek));
        LocalDate weekTo = weekFrom.plusDays(6);

        List<FocusDayStatResponse> weekDays = computeDailyStats(userId, weekFrom, weekTo, now);
        FocusDayStatResponse todayStat = weekDays.stream()
                .filter(d -> d.date().equals(effectiveDate))
                .findFirst()
                .orElse(new FocusDayStatResponse(effectiveDate, 0, 0, 0));

        List<FocusSessionEntity> weekWorkSessions = sessionRepository
                .findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
                        userId, FocusSessionKind.WORK, weekFrom, weekTo
                );

        int weekPlanned = weekDays.stream().mapToInt(FocusDayStatResponse::plannedSeconds).sum();
        int weekActual = weekDays.stream().mapToInt(FocusDayStatResponse::actualSeconds).sum();
        int weekCompleted = weekDays.stream().mapToInt(FocusDayStatResponse::completedSessions).sum();
        int weekTotal = (int) weekWorkSessions.stream()
                .filter(s -> s.getStatus() != FocusSessionStatus.CANCELLED)
                .count();

        int workInterval = Math.max(1, settings.focusWorkSeconds());
        int todayPlannedSessions = todayStat.plannedSeconds() > 0
                ? (int) Math.round((double) todayStat.plannedSeconds() / workInterval)
                : 0;
        int todayRemaining = Math.max(0, todayStat.plannedSeconds() - todayStat.actualSeconds());

        Map<UUID, String> taskTitles = resolveTaskTitles(userId, weekWorkSessions);
        Map<UUID, String> planItemTitles = resolvePlanItemTitles(userId, weekWorkSessions);
        FocusSessionResponse activeResponse = sessionRepository.findByActiveUserId(userId)
                .map(s -> toResponse(
                        s,
                        resolveTaskTitle(userId, s.getTaskId(), taskTitles),
                        resolvePlanItemTitle(userId, s.getPlanItemId(), planItemTitles),
                        now
                ))
                .orElse(null);

        List<FocusSessionResponse> recent = weekWorkSessions.stream()
                .filter(s -> s.getStatus() != FocusSessionStatus.CANCELLED)
                .limit(RECENT_LIMIT)
                .map(s -> toResponse(s, taskTitles.get(s.getTaskId()), planItemTitles.get(s.getPlanItemId()), now))
                .toList();

        return new FocusOverviewResponse(
                effectiveDate,
                now,
                activeResponse,
                todayStat.plannedSeconds(),
                todayStat.actualSeconds(),
                todayRemaining,
                todayStat.completedSessions(),
                todayPlannedSessions,
                weekFrom,
                weekTo,
                weekPlanned,
                weekActual,
                weekCompleted,
                weekTotal,
                weekDays,
                recent
        );
    }

    @Override
    public ActiveFocusSessionResponse getActiveSession(UUID userId) {
        Instant now = clock.instant();
        FocusSessionResponse active = sessionRepository.findByActiveUserId(userId)
                .map(s -> toResponse(
                        s,
                        resolveTaskTitle(userId, s.getTaskId(), Map.of()),
                        resolvePlanItemTitle(userId, s.getPlanItemId(), Map.of()),
                        now
                ))
                .orElse(null);
        return new ActiveFocusSessionResponse(active, now);
    }

    @Override
    @Transactional
    public FocusSessionResponse startSession(UUID userId, StartFocusSessionRequest request) {
        Instant now = clock.instant();

        if (request.clientId() != null) {
            Optional<FocusSessionEntity> existing = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                FocusSessionEntity found = existing.get();
                return toResponse(
                        found,
                        resolveTaskTitle(userId, found.getTaskId(), Map.of()),
                        resolvePlanItemTitle(userId, found.getPlanItemId(), Map.of()),
                        now
                );
            }
        }

        if (sessionRepository.findByActiveUserId(userId).isPresent()) {
            throw new ConflictException(
                    "ACTIVE_SESSION_EXISTS",
                    "A focus session is already active. Pause or finish it before starting another."
            );
        }

        String taskTitle = null;
        if (request.taskId() != null) {
            TaskResponse task = taskService.findById(userId, request.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Linked task not found"));
            taskTitle = task.title();
        }

        String planItemTitle = null;
        if (request.planItemId() != null) {
            PlanItemResponse planItem = planItemService.findById(userId, request.planItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found"));
            planItemTitle = planItem.title();
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        FocusSessionKind kind = request.kind() != null ? request.kind() : FocusSessionKind.WORK;
        int plannedSeconds = request.plannedSeconds() != null
                ? request.plannedSeconds()
                : (kind == FocusSessionKind.WORK ? settings.focusWorkSeconds() : settings.focusBreakSeconds());

        ZoneId zone = ZoneId.of(settings.timezone());
        LocalDate sessionDate = now.atZone(zone).toLocalDate();

        FocusSessionEntity entity = new FocusSessionEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                kind,
                FocusSessionStatus.RUNNING,
                sessionDate,
                now,
                plannedSeconds,
                now
        );
        entity.setTaskId(request.taskId());
        entity.setPlanItemId(request.planItemId());

        try {
            FocusSessionEntity saved = sessionRepository.saveAndFlush(entity);
            if (saved.getKind() == FocusSessionKind.WORK) {
                recalculateLinkedPlanItem(userId, saved.getPlanItemId());
            }
            log.atInfo()
                    .addKeyValue("userId", userId)
                    .addKeyValue("sessionId", saved.getId())
                    .addKeyValue("kind", saved.getKind())
                    .log("Focus session started");
            return toResponse(saved, taskTitle, planItemTitle, now);
        } catch (DataIntegrityViolationException ex) {
            if (request.clientId() != null) {
                Optional<FocusSessionEntity> replay = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
                if (replay.isPresent()) {
                    FocusSessionEntity found = replay.get();
                    return toResponse(
                            found,
                            resolveTaskTitle(userId, found.getTaskId(), Map.of()),
                            resolvePlanItemTitle(userId, found.getPlanItemId(), Map.of()),
                            now
                    );
                }
            }
            throw new ConflictException(
                    "ACTIVE_SESSION_EXISTS",
                    "A focus session is already active. Pause or finish it before starting another."
            );
        }
    }

    @Override
    @Transactional
    public FocusSessionResponse pauseSession(UUID userId, UUID sessionId) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        Instant now = clock.instant();

        if (entity.getStatus() == FocusSessionStatus.PAUSED) {
            return toResponse(
                    entity,
                    resolveTaskTitle(userId, entity.getTaskId(), Map.of()),
                    resolvePlanItemTitle(userId, entity.getPlanItemId(), Map.of()),
                    now
            );
        }
        if (entity.getStatus() != FocusSessionStatus.RUNNING) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only a running focus session can be paused");
        }

        entity.setStatus(FocusSessionStatus.PAUSED);
        entity.setPausedAt(now);
        entity.setUpdatedAt(now);
        FocusSessionEntity saved = sessionRepository.save(entity);
        return toResponse(
                saved,
                resolveTaskTitle(userId, saved.getTaskId(), Map.of()),
                resolvePlanItemTitle(userId, saved.getPlanItemId(), Map.of()),
                now
        );
    }

    @Override
    @Transactional
    public FocusSessionResponse resumeSession(UUID userId, UUID sessionId) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        Instant now = clock.instant();

        if (entity.getStatus() == FocusSessionStatus.RUNNING) {
            return toResponse(
                    entity,
                    resolveTaskTitle(userId, entity.getTaskId(), Map.of()),
                    resolvePlanItemTitle(userId, entity.getPlanItemId(), Map.of()),
                    now
            );
        }
        if (entity.getStatus() != FocusSessionStatus.PAUSED) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only a paused focus session can be resumed");
        }

        int addedPause = entity.getPausedAt() != null
                ? (int) Math.max(0, Duration.between(entity.getPausedAt(), now).getSeconds())
                : 0;
        entity.setPausedSeconds(entity.getPausedSeconds() + addedPause);
        entity.setPausedAt(null);
        entity.setStatus(FocusSessionStatus.RUNNING);
        entity.setUpdatedAt(now);
        FocusSessionEntity saved = sessionRepository.save(entity);
        return toResponse(
                saved,
                resolveTaskTitle(userId, saved.getTaskId(), Map.of()),
                resolvePlanItemTitle(userId, saved.getPlanItemId(), Map.of()),
                now
        );
    }

    @Override
    @Transactional
    public FocusSessionResponse finishSession(UUID userId, UUID sessionId, FinishFocusSessionRequest request) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        Instant now = clock.instant();

        if (!entity.isActive()) {
            throw new ConflictException("INVALID_SESSION_STATE", "Focus session is already finished");
        }

        if (entity.getStatus() == FocusSessionStatus.PAUSED && entity.getPausedAt() != null) {
            int addedPause = (int) Math.max(0, Duration.between(entity.getPausedAt(), now).getSeconds());
            entity.setPausedSeconds(entity.getPausedSeconds() + addedPause);
            entity.setPausedAt(null);
        }

        int computedElapsed = computeElapsedSeconds(entity, now);
        int actualSeconds = request != null && request.actualSeconds() != null
                ? request.actualSeconds()
                : computedElapsed;

        FocusSessionStatus finalStatus = actualSeconds >= entity.getPlannedSeconds()
                ? FocusSessionStatus.COMPLETED
                : FocusSessionStatus.ENDED_EARLY;

        entity.setStatus(finalStatus);
        entity.setActiveUserId(null);
        entity.setEndedAt(now);
        entity.setActualSeconds(actualSeconds);
        if (request != null && request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }
        entity.setUpdatedAt(now);

        FocusSessionEntity saved = sessionRepository.saveAndFlush(entity);
        if (saved.getKind() == FocusSessionKind.WORK) {
            recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        }
        log.atInfo()
                .addKeyValue("userId", userId)
                .addKeyValue("sessionId", saved.getId())
                .addKeyValue("status", saved.getStatus())
                .addKeyValue("actualSeconds", saved.getActualSeconds())
                .log("Focus session finished");
        return toResponse(
                saved,
                resolveTaskTitle(userId, saved.getTaskId(), Map.of()),
                resolvePlanItemTitle(userId, saved.getPlanItemId(), Map.of()),
                now
        );
    }

    @Override
    @Transactional
    public FocusSessionResponse cancelSession(UUID userId, UUID sessionId) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        Instant now = clock.instant();

        if (!entity.isActive()) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only an active focus session can be cancelled");
        }

        entity.setStatus(FocusSessionStatus.CANCELLED);
        entity.setActiveUserId(null);
        entity.setPausedAt(null);
        entity.setEndedAt(now);
        entity.setActualSeconds(0);
        entity.setUpdatedAt(now);

        FocusSessionEntity saved = sessionRepository.saveAndFlush(entity);
        if (saved.getKind() == FocusSessionKind.WORK) {
            recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        }
        return toResponse(
                saved,
                resolveTaskTitle(userId, saved.getTaskId(), Map.of()),
                resolvePlanItemTitle(userId, saved.getPlanItemId(), Map.of()),
                now
        );
    }

    @Override
    @Transactional
    public FocusSessionResponse logManualSession(UUID userId, LogManualFocusSessionRequest request) {
        Instant now = clock.instant();

        if (request.clientId() != null) {
            Optional<FocusSessionEntity> existing = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                FocusSessionEntity found = existing.get();
                return toResponse(
                        found,
                        resolveTaskTitle(userId, found.getTaskId(), Map.of()),
                        resolvePlanItemTitle(userId, found.getPlanItemId(), Map.of()),
                        now
                );
            }
        }

        String taskTitle = null;
        if (request.taskId() != null) {
            TaskResponse task = taskService.findById(userId, request.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Linked task not found"));
            taskTitle = task.title();
        }

        String planItemTitle = null;
        if (request.planItemId() != null) {
            PlanItemResponse planItem = planItemService.findById(userId, request.planItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found"));
            planItemTitle = planItem.title();
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        ZoneId zone = ZoneId.of(settings.timezone());
        LocalTime startLocal = LocalTime.parse(request.startTime(), HH_MM);
        Instant startedAt = request.date().atTime(startLocal).atZone(zone).toInstant();
        Instant endedAt = startedAt.plusSeconds(request.actualSeconds());
        ensureNotEndingInFuture(endedAt, now);

        FocusSessionStatus status = request.actualSeconds() >= request.plannedSeconds()
                ? FocusSessionStatus.COMPLETED
                : FocusSessionStatus.ENDED_EARLY;

        FocusSessionEntity entity = new FocusSessionEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                FocusSessionKind.WORK,
                status,
                request.date(),
                startedAt,
                request.plannedSeconds(),
                now
        );
        entity.setEndedAt(endedAt);
        entity.setActualSeconds(request.actualSeconds());
        entity.setTaskId(request.taskId());
        entity.setPlanItemId(request.planItemId());
        entity.setNote(trimToNull(request.note()));

        FocusSessionEntity saved = sessionRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toResponse(saved, taskTitle, planItemTitle, now);
    }

    @Override
    public List<FocusSessionResponse> listSessions(UUID userId, LocalDate from, LocalDate to) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate effectiveTo = to != null ? to : today;
        LocalDate effectiveFrom = from != null ? from : effectiveTo.minusDays(13);

        if (effectiveTo.isBefore(effectiveFrom)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        if (ChronoUnit.DAYS.between(effectiveFrom, effectiveTo) + 1 > MAX_HISTORY_DAYS) {
            throw new InvalidRequestException("DATE_RANGE_TOO_LARGE", "Date range cannot exceed " + MAX_HISTORY_DAYS + " days");
        }

        List<FocusSessionEntity> entities = sessionRepository
                .findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(userId, effectiveFrom, effectiveTo)
                .stream()
                .filter(s -> s.getStatus() != FocusSessionStatus.CANCELLED)
                .toList();

        Map<UUID, String> titles = resolveTaskTitles(userId, entities);
        Map<UUID, String> planItemTitles = resolvePlanItemTitles(userId, entities);
        return entities.stream()
                .map(s -> toResponse(s, titles.get(s.getTaskId()), planItemTitles.get(s.getPlanItemId()), now))
                .toList();
    }

    @Override
    @Transactional
    public FocusSessionResponse updateSession(UUID userId, UUID sessionId, UpdateFocusSessionRequest request) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        Instant now = clock.instant();
        UUID previousPlanItemId = entity.getPlanItemId();

        if (Boolean.TRUE.equals(request.clearTask())) {
            entity.setTaskId(null);
        } else if (request.taskId() != null) {
            if (taskService.findById(userId, request.taskId()).isEmpty()) {
                throw new ResourceNotFoundException("TASK_NOT_FOUND", "Linked task not found");
            }
            entity.setTaskId(request.taskId());
        }

        if (Boolean.TRUE.equals(request.clearPlanItem())) {
            entity.setPlanItemId(null);
        } else if (request.planItemId() != null) {
            if (planItemService.findById(userId, request.planItemId()).isEmpty()) {
                throw new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found");
            }
            entity.setPlanItemId(request.planItemId());
        }

        if (!entity.isActive() && (request.startTime() != null || request.actualSeconds() != null)) {
            Instant candidateStart = entity.getStartedAt();
            if (request.startTime() != null) {
                ZoneId zone = ZoneId.of(accountService.getSettings(userId).timezone());
                LocalTime startLocal = LocalTime.parse(request.startTime(), HH_MM);
                candidateStart = entity.getSessionDate().atTime(startLocal).atZone(zone).toInstant();
            }
            int candidateActual = request.actualSeconds() != null ? request.actualSeconds() : entity.getActualSeconds();
            Instant candidateEnd = candidateStart.plusSeconds(candidateActual);
            ensureNotEndingInFuture(candidateEnd, now);

            entity.setStartedAt(candidateStart);
            entity.setActualSeconds(candidateActual);
            entity.setEndedAt(candidateEnd);
            if (request.actualSeconds() != null
                    && (entity.getStatus() == FocusSessionStatus.COMPLETED || entity.getStatus() == FocusSessionStatus.ENDED_EARLY)) {
                entity.setStatus(candidateActual >= entity.getPlannedSeconds()
                        ? FocusSessionStatus.COMPLETED
                        : FocusSessionStatus.ENDED_EARLY);
            }
        }

        if (request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }

        entity.setUpdatedAt(now);
        FocusSessionEntity saved = sessionRepository.saveAndFlush(entity);
        if (saved.getKind() == FocusSessionKind.WORK) {
            if (previousPlanItemId != null && !previousPlanItemId.equals(saved.getPlanItemId())) {
                recalculateLinkedPlanItem(userId, previousPlanItemId);
            }
            recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        }
        return toResponse(
                saved,
                resolveTaskTitle(userId, saved.getTaskId(), Map.of()),
                resolvePlanItemTitle(userId, saved.getPlanItemId(), Map.of()),
                now
        );
    }

    @Override
    @Transactional
    public void deleteSession(UUID userId, UUID sessionId) {
        FocusSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("FOCUS_SESSION_NOT_FOUND", "Focus session not found"));
        UUID linkedPlanItemId = entity.getPlanItemId();
        FocusSessionKind kind = entity.getKind();
        sessionRepository.delete(entity);
        sessionRepository.flush();
        if (kind == FocusSessionKind.WORK) {
            recalculateLinkedPlanItem(userId, linkedPlanItemId);
        }
    }

    @Override
    public FocusTargetResponse getTargets(UUID userId, LocalDate requestedDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate effectiveDate = requestedDate != null
                ? requestedDate
                : clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
        Optional<FocusTargetEntity> targetOpt = targetRepository
                .findFirstByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(userId, effectiveDate);
        if (targetOpt.isEmpty()) {
            return FocusTargetResponse.empty();
        }
        FocusTargetEntity entity = targetOpt.get();
        LocalDate weekStart = resolveWeekStart(effectiveDate, settings.weekStartsOn());
        Optional<FocusDeloadWeekEntity> deloadOpt = deloadWeekRepository
                .findByUserIdAndWeekStartDate(userId, weekStart);
        if (deloadOpt.isEmpty()) {
            return toTargetResponse(entity, false);
        }
        int[] scaled = FocusProgressionCalculator.scaleWeekForDeload(
                toDayArray(entity),
                deloadOpt.get().getLoadPercent(),
                settings.focusWorkSeconds()
        );
        return new FocusTargetResponse(
                entity.getId(),
                entity.getEffectiveFrom(),
                true,
                scaled[0],
                scaled[1],
                scaled[2],
                scaled[3],
                scaled[4],
                scaled[5],
                scaled[6],
                FocusProgressionCalculator.sum(scaled),
                entity.getPeakDaySeconds(),
                true
        );
    }

    @Override
    @Transactional
    public FocusTargetResponse saveTargets(UUID userId, FocusTargetRequest request) {
        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate effectiveFrom = request.effectiveFrom() != null
                ? request.effectiveFrom()
                : now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        FocusTargetEntity entity = targetRepository.findByUserIdAndEffectiveFrom(userId, effectiveFrom)
                .orElseGet(() -> new FocusTargetEntity(UUID.randomUUID(), userId, effectiveFrom, now));

        entity.setMondaySeconds(request.mondaySeconds());
        entity.setTuesdaySeconds(request.tuesdaySeconds());
        entity.setWednesdaySeconds(request.wednesdaySeconds());
        entity.setThursdaySeconds(request.thursdaySeconds());
        entity.setFridaySeconds(request.fridaySeconds());
        entity.setSaturdaySeconds(request.saturdaySeconds());
        entity.setSundaySeconds(request.sundaySeconds());
        entity.setPeakDaySeconds(request.peakDaySeconds());
        entity.setUpdatedAt(now);

        FocusTargetEntity saved = targetRepository.save(entity);
        LocalDate weekStart = resolveWeekStart(effectiveFrom, settings.weekStartsOn());
        boolean isDeload = deloadWeekRepository.findByUserIdAndWeekStartDate(userId, weekStart).isPresent();
        return toTargetResponse(saved, isDeload);
    }

    @Override
    public FocusProgressionResponse getProgression(UUID userId) {
        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate currentWeekStart = resolveWeekStart(today, settings.weekStartsOn());
        LocalDate lastWeekStart = currentWeekStart.minusWeeks(1);
        LocalDate lastWeekEnd = lastWeekStart.plusDays(6);

        List<FocusDayStatResponse> lastWeekStats = computeDailyStats(userId, lastWeekStart, lastWeekEnd, now);
        int lastWeekActual = lastWeekStats.stream().mapToInt(FocusDayStatResponse::actualSeconds).sum();
        int lastWeekTarget = lastWeekStats.stream().mapToInt(FocusDayStatResponse::plannedSeconds).sum();
        FocusProgressionLastWeekResponse lastWeek = new FocusProgressionLastWeekResponse(lastWeekActual, lastWeekTarget);

        List<FocusTargetEntity> allTargetsAsc = targetRepository.findByUserIdOrderByEffectiveFromAsc(userId);
        List<FocusDeloadWeekEntity> scheduledDeloads = deloadWeekRepository.findByUserIdOrderByWeekStartDateAsc(userId);

        FocusProgressionSuggestionResponse suggestion = computePendingSuggestion(
                userId, settings, currentWeekStart, allTargetsAsc, scheduledDeloads, now
        );
        FocusDeloadWeekResponse deloadWeek = computeUpcomingDeloadWeek(
                settings, currentWeekStart, allTargetsAsc, scheduledDeloads
        );

        return new FocusProgressionResponse(lastWeek, suggestion, deloadWeek);
    }

    @Override
    @Transactional
    public FocusTargetResponse acceptProgressionSuggestion(UUID userId, UUID suggestionId) {
        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate currentWeekStart = resolveWeekStart(today, settings.weekStartsOn());

        List<FocusTargetEntity> allTargetsAsc = targetRepository.findByUserIdOrderByEffectiveFromAsc(userId);
        List<FocusDeloadWeekEntity> scheduledDeloads = deloadWeekRepository.findByUserIdOrderByWeekStartDateAsc(userId);
        FocusProgressionSuggestionResponse suggestion = computePendingSuggestion(
                userId, settings, currentWeekStart, allTargetsAsc, scheduledDeloads, now
        );

        if (suggestion == null || !suggestion.id().equals(suggestionId)) {
            throw new ResourceNotFoundException("PROGRESSION_SUGGESTION_NOT_FOUND", "Progression suggestion not found");
        }

        Integer existingPeakDay = allTargetsAsc.isEmpty()
                ? null
                : allTargetsAsc.getLast().getPeakDaySeconds();

        targetRepository.deleteByUserIdAndEffectiveFromAfter(userId, suggestion.weekStart());
        targetRepository.flush();

        FocusTargetRequest targetReq = new FocusTargetRequest(
                suggestion.weekStart(),
                suggestion.mondaySeconds(),
                suggestion.tuesdaySeconds(),
                suggestion.wednesdaySeconds(),
                suggestion.thursdaySeconds(),
                suggestion.fridaySeconds(),
                suggestion.saturdaySeconds(),
                suggestion.sundaySeconds(),
                existingPeakDay
        );
        FocusTargetResponse savedTargets = saveTargets(userId, targetReq);

        progressionDecisionRepository.save(new FocusProgressionDecisionEntity(
                UUID.randomUUID(),
                userId,
                currentWeekStart,
                suggestion.id(),
                suggestion.kind(),
                FocusProgressionDecisionType.ACCEPTED,
                now
        ));

        return savedTargets;
    }

    @Override
    @Transactional
    public void dismissProgressionSuggestion(UUID userId, UUID suggestionId) {
        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate currentWeekStart = resolveWeekStart(today, settings.weekStartsOn());

        List<FocusTargetEntity> allTargetsAsc = targetRepository.findByUserIdOrderByEffectiveFromAsc(userId);
        List<FocusDeloadWeekEntity> scheduledDeloads = deloadWeekRepository.findByUserIdOrderByWeekStartDateAsc(userId);
        FocusProgressionSuggestionResponse suggestion = computePendingSuggestion(
                userId, settings, currentWeekStart, allTargetsAsc, scheduledDeloads, now
        );

        if (suggestion == null || !suggestion.id().equals(suggestionId)) {
            throw new ResourceNotFoundException("PROGRESSION_SUGGESTION_NOT_FOUND", "Progression suggestion not found");
        }

        progressionDecisionRepository.save(new FocusProgressionDecisionEntity(
                UUID.randomUUID(),
                userId,
                currentWeekStart,
                suggestion.id(),
                suggestion.kind(),
                FocusProgressionDecisionType.DISMISSED,
                now
        ));
    }

    @Override
    @Transactional
    public FocusDeloadWeekResponse scheduleDeloadWeek(UUID userId, ScheduleFocusDeloadWeekRequest request) {
        Instant now = clock.instant();
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate currentWeekStart = resolveWeekStart(today, settings.weekStartsOn());
        LocalDate normalizedWeekStart = resolveWeekStart(request.weekStart(), settings.weekStartsOn());

        if (!normalizedWeekStart.isBefore(currentWeekStart)) {
            deloadWeekRepository.deleteByUserIdAndWeekStartDateGreaterThanEqual(userId, currentWeekStart);
            deloadWeekRepository.flush();
        }

        FocusDeloadWeekEntity entity = deloadWeekRepository
                .findByUserIdAndWeekStartDate(userId, normalizedWeekStart)
                .orElseGet(() -> new FocusDeloadWeekEntity(
                        UUID.randomUUID(),
                        userId,
                        normalizedWeekStart,
                        FocusProgressionCalculator.DEFAULT_DELOAD_LOAD_PERCENT,
                        now
                ));
        entity.setLoadPercent(FocusProgressionCalculator.DEFAULT_DELOAD_LOAD_PERCENT);
        entity.setUpdatedAt(now);
        FocusDeloadWeekEntity saved = deloadWeekRepository.save(entity);

        Optional<FocusTargetEntity> effectiveTarget = targetRepository
                .findFirstByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(userId, normalizedWeekStart.plusDays(6));
        int deloadTargetTotal = effectiveTarget
                .map(t -> FocusProgressionCalculator.sum(FocusProgressionCalculator.scaleWeekForDeload(
                        toDayArray(t), saved.getLoadPercent(), settings.focusWorkSeconds())))
                .orElse(0);

        return new FocusDeloadWeekResponse(saved.getWeekStartDate(), deloadTargetTotal, true);
    }

    @Override
    public List<FocusDayStatResponse> getDailyStats(UUID userId, LocalDate from, LocalDate to) {
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(accountService.getSettings(userId).timezone());
        LocalDate[] range = resolveStatsRange(from, to, now.atZone(zone).toLocalDate());
        return computeDailyStats(userId, range[0], range[1], now);
    }

    @Override
    public List<FocusHourStatResponse> getHourlyStats(UUID userId, LocalDate from, LocalDate to) {
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(accountService.getSettings(userId).timezone());
        LocalDate[] range = resolveStatsRange(from, to, now.atZone(zone).toLocalDate());

        List<FocusSessionEntity> workSessions = sessionRepository
                .findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
                        userId, FocusSessionKind.WORK, range[0], range[1]
                );

        int[] buckets = new int[24];
        for (FocusSessionEntity session : workSessions) {
            if (session.getStatus() == FocusSessionStatus.CANCELLED) {
                continue;
            }
            int actualSeconds = session.isActive()
                    ? computeElapsedSeconds(session, now)
                    : session.getActualSeconds();
            Instant wallStart = session.getStartedAt();
            Instant wallEnd = resolveWallEnd(session, now, actualSeconds);
            distributeSessionAcrossHours(wallStart, wallEnd, actualSeconds, zone, buckets);
        }

        List<FocusHourStatResponse> result = new ArrayList<>(24);
        for (int hour = 0; hour < 24; hour++) {
            result.add(new FocusHourStatResponse(hour, buckets[hour]));
        }
        return result;
    }

    private LocalDate[] resolveStatsRange(LocalDate from, LocalDate to, LocalDate today) {
        LocalDate effectiveTo = to != null ? to : today;
        LocalDate effectiveFrom = from != null ? from : effectiveTo.minusDays(83);
        if (effectiveTo.isBefore(effectiveFrom)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        if (ChronoUnit.DAYS.between(effectiveFrom, effectiveTo) + 1 > MAX_STATS_DAYS) {
            throw new InvalidRequestException("DATE_RANGE_TOO_LARGE", "Date range cannot exceed " + MAX_STATS_DAYS + " days");
        }
        return new LocalDate[]{effectiveFrom, effectiveTo};
    }

    private Instant resolveWallEnd(FocusSessionEntity session, Instant now, int actualSeconds) {
        if (session.getStatus() == FocusSessionStatus.PAUSED && session.getPausedAt() != null) {
            return session.getPausedAt();
        }
        if (session.isActive()) {
            return now;
        }
        if (session.getEndedAt() != null) {
            return session.getEndedAt();
        }
        return session.getStartedAt().plusSeconds(actualSeconds);
    }

    public static void distributeSessionAcrossHours(
            Instant wallStart,
            Instant wallEnd,
            int actualSeconds,
            ZoneId zone,
            int[] hourlyBuckets
    ) {
        if (actualSeconds <= 0) {
            return;
        }
        long wallDuration = Duration.between(wallStart, wallEnd).getSeconds();
        if (wallDuration <= 0) {
            hourlyBuckets[wallStart.atZone(zone).getHour()] += actualSeconds;
            return;
        }

        record HourSlice(int hour, long wallSeconds) {}
        List<HourSlice> slices = new ArrayList<>();
        Instant cursor = wallStart;
        while (cursor.isBefore(wallEnd)) {
            ZonedDateTime zdt = cursor.atZone(zone);
            Instant nextBoundary = zdt.truncatedTo(ChronoUnit.HOURS).plusHours(1).toInstant();
            if (!nextBoundary.isAfter(cursor)) {
                nextBoundary = cursor.plusSeconds(3600);
            }
            Instant segEnd = nextBoundary.isBefore(wallEnd) ? nextBoundary : wallEnd;
            long segSeconds = Duration.between(cursor, segEnd).getSeconds();
            if (segSeconds > 0) {
                slices.add(new HourSlice(zdt.getHour(), segSeconds));
            }
            cursor = segEnd;
        }

        if (slices.isEmpty()) {
            hourlyBuckets[wallStart.atZone(zone).getHour()] += actualSeconds;
            return;
        }

        long totalWall = slices.stream().mapToLong(HourSlice::wallSeconds).sum();
        long[] floors = new long[slices.size()];
        long[] remainders = new long[slices.size()];
        long allocated = 0;
        for (int i = 0; i < slices.size(); i++) {
            long numerator = (long) actualSeconds * slices.get(i).wallSeconds();
            floors[i] = numerator / totalWall;
            remainders[i] = numerator % totalWall;
            allocated += floors[i];
        }

        int remaining = (int) (actualSeconds - allocated);
        if (remaining > 0) {
            List<Integer> order = new ArrayList<>(slices.size());
            for (int i = 0; i < slices.size(); i++) {
                order.add(i);
            }
            order.sort((a, b) -> Long.compare(remainders[b], remainders[a]));
            for (int i = 0; i < remaining; i++) {
                floors[order.get(i)]++;
            }
        }

        for (int i = 0; i < slices.size(); i++) {
            hourlyBuckets[slices.get(i).hour()] += (int) floors[i];
        }
    }

    private List<FocusDayStatResponse> computeDailyStats(UUID userId, LocalDate from, LocalDate to, Instant now) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        List<FocusTargetEntity> targets = targetRepository
                .findByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(userId, to);

        LocalDate firstWeekStart = resolveWeekStart(from, settings.weekStartsOn());
        LocalDate lastWeekStart = resolveWeekStart(to, settings.weekStartsOn());
        Map<LocalDate, Integer> deloadByWeekStart = new HashMap<>();
        for (FocusDeloadWeekEntity deload : deloadWeekRepository
                .findByUserIdAndWeekStartDateBetween(userId, firstWeekStart, lastWeekStart)) {
            deloadByWeekStart.put(deload.getWeekStartDate(), deload.getLoadPercent());
        }

        List<FocusSessionEntity> workSessions = sessionRepository
                .findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
                        userId, FocusSessionKind.WORK, from, to
                );

        List<PlanItemResponse> planItems = planItemService.getPlanItemsInRange(userId, from, to);
        Map<LocalDate, Integer> plannedFocusFromBlocks = new HashMap<>();
        for (PlanItemResponse item : planItems) {
            if (item.type() == PlanItemType.FOCUS) {
                plannedFocusFromBlocks.merge(item.date(), item.durationSeconds(), Integer::sum);
            }
        }

        Map<LocalDate, Integer> actualByDate = new HashMap<>();
        Map<LocalDate, Integer> completedByDate = new HashMap<>();
        for (FocusSessionEntity session : workSessions) {
            if (session.getStatus() == FocusSessionStatus.CANCELLED) {
                continue;
            }
            int seconds = session.isActive()
                    ? computeElapsedSeconds(session, now)
                    : session.getActualSeconds();
            actualByDate.merge(session.getSessionDate(), seconds, Integer::sum);
            if (session.getStatus() == FocusSessionStatus.COMPLETED) {
                completedByDate.merge(session.getSessionDate(), 1, Integer::sum);
            }
        }

        List<FocusDayStatResponse> result = new ArrayList<>();
        for (LocalDate cursor = from; !cursor.isAfter(to); cursor = cursor.plusDays(1)) {
            int planned = resolvePlannedSecondsForDate(cursor, targets, plannedFocusFromBlocks);
            LocalDate weekStart = resolveWeekStart(cursor, settings.weekStartsOn());
            Integer deloadPercent = deloadByWeekStart.get(weekStart);
            if (deloadPercent != null && planned > 0) {
                planned = FocusProgressionCalculator.scaleDayForDeload(
                        planned, deloadPercent, settings.focusWorkSeconds()
                );
            }
            result.add(new FocusDayStatResponse(
                    cursor,
                    planned,
                    actualByDate.getOrDefault(cursor, 0),
                    completedByDate.getOrDefault(cursor, 0)
            ));
        }
        return result;
    }

    private FocusProgressionSuggestionResponse computePendingSuggestion(
            UUID userId,
            UserSettingsResponse settings,
            LocalDate currentWeekStart,
            List<FocusTargetEntity> allTargetsAsc,
            List<FocusDeloadWeekEntity> scheduledDeloads,
            Instant now
    ) {
        if (progressionDecisionRepository.findByUserIdAndWeekStartDate(userId, currentWeekStart).isPresent()) {
            return null;
        }

        DayOfWeek startOfWeek = settings.weekStartsOn() == WeekStartDay.SUNDAY
                ? DayOfWeek.SUNDAY
                : DayOfWeek.MONDAY;
        int sessionSeconds = Math.max(60, settings.focusWorkSeconds());

        if (allTargetsAsc.isEmpty()) {
            return computeStartSuggestion(userId, currentWeekStart, startOfWeek, sessionSeconds, now);
        }

        Set<LocalDate> deloadWeekStarts = new HashSet<>();
        for (FocusDeloadWeekEntity deload : scheduledDeloads) {
            deloadWeekStarts.add(deload.getWeekStartDate());
        }

        FocusTargetEntity currentBase = findEffectiveTarget(allTargetsAsc, currentWeekStart.plusDays(6));
        if (currentBase == null) {
            return null;
        }

        List<LocalDate> evaluatedWeeks = new ArrayList<>(2);
        for (int back = 1; back <= 8 && evaluatedWeeks.size() < 2; back++) {
            LocalDate candidateWeek = currentWeekStart.minusWeeks(back);
            if (!deloadWeekStarts.contains(candidateWeek)) {
                evaluatedWeeks.add(candidateWeek);
            }
        }
        if (evaluatedWeeks.isEmpty()) {
            return null;
        }

        LocalDate latestWeek = evaluatedWeeks.getFirst();
        int[] latestSummary = computeWeekActualAndTarget(userId, latestWeek, allTargetsAsc, now);
        if (latestSummary[1] <= 0) {
            return null;
        }

        double latestRatio = (double) latestSummary[0] / latestSummary[1];
        int[] baseDays = toDayArray(currentBase);

        if (latestRatio >= FocusProgressionCalculator.INCREASE_THRESHOLD) {
            int[] increased = FocusProgressionCalculator.proposeIncrease(
                    baseDays, currentBase.getPeakDaySeconds(), sessionSeconds
            );
            if (increased == null) {
                return null;
            }
            return buildSuggestion(userId, currentWeekStart, FocusProgressionSuggestionKind.INCREASE, increased);
        }

        if (latestRatio < FocusProgressionCalculator.DECREASE_THRESHOLD && evaluatedWeeks.size() >= 2) {
            int[] prevSummary = computeWeekActualAndTarget(userId, evaluatedWeeks.get(1), allTargetsAsc, now);
            if (prevSummary[1] > 0 && (double) prevSummary[0] / prevSummary[1] < FocusProgressionCalculator.DECREASE_THRESHOLD) {
                int[] decreased = FocusProgressionCalculator.proposeDecrease(baseDays, sessionSeconds);
                if (decreased == null) {
                    return null;
                }
                return buildSuggestion(userId, currentWeekStart, FocusProgressionSuggestionKind.DECREASE, decreased);
            }
        }

        return null;
    }

    private FocusProgressionSuggestionResponse computeStartSuggestion(
            UUID userId,
            LocalDate currentWeekStart,
            DayOfWeek startOfWeek,
            int sessionSeconds,
            Instant now
    ) {
        List<FocusSessionEntity> workSessions = sessionRepository
                .findByUserIdAndKindOrderBySessionDateAscStartedAtAsc(userId, FocusSessionKind.WORK);
        Map<LocalDate, Integer> actualByDate = new HashMap<>();
        for (FocusSessionEntity session : workSessions) {
            if (session.getStatus() == FocusSessionStatus.CANCELLED) {
                continue;
            }
            int seconds = session.isActive()
                    ? computeElapsedSeconds(session, now)
                    : session.getActualSeconds();
            actualByDate.merge(session.getSessionDate(), seconds, Integer::sum);
        }

        int[] startDays = FocusProgressionCalculator.proposeStartFromFirstTwoWeeks(
                actualByDate, currentWeekStart, startOfWeek, sessionSeconds
        );
        if (startDays == null) {
            return null;
        }
        return buildSuggestion(userId, currentWeekStart, FocusProgressionSuggestionKind.START, startDays);
    }

    private FocusDeloadWeekResponse computeUpcomingDeloadWeek(
            UserSettingsResponse settings,
            LocalDate currentWeekStart,
            List<FocusTargetEntity> allTargetsAsc,
            List<FocusDeloadWeekEntity> scheduledDeloads
    ) {
        if (allTargetsAsc.isEmpty()) {
            return null;
        }
        FocusTargetEntity latestTarget = allTargetsAsc.getLast();
        int[] baseDays = toDayArray(latestTarget);
        if (FocusProgressionCalculator.sum(baseDays) <= 0) {
            return null;
        }

        Optional<FocusDeloadWeekEntity> upcomingScheduled = scheduledDeloads.stream()
                .filter(d -> !d.getWeekStartDate().isBefore(currentWeekStart))
                .findFirst();
        if (upcomingScheduled.isPresent()) {
            FocusDeloadWeekEntity deload = upcomingScheduled.get();
            FocusTargetEntity effective = findEffectiveTarget(allTargetsAsc, deload.getWeekStartDate().plusDays(6));
            int[] effectiveDays = effective != null ? toDayArray(effective) : baseDays;
            int targetSeconds = FocusProgressionCalculator.sum(
                    FocusProgressionCalculator.scaleWeekForDeload(
                            effectiveDays, deload.getLoadPercent(), settings.focusWorkSeconds()
                    )
            );
            return new FocusDeloadWeekResponse(deload.getWeekStartDate(), targetSeconds, true);
        }

        DayOfWeek startOfWeek = settings.weekStartsOn() == WeekStartDay.SUNDAY
                ? DayOfWeek.SUNDAY
                : DayOfWeek.MONDAY;
        LocalDate proposedWeekStart = FocusProgressionCalculator.nextEveryFourthWeekDeload(
                allTargetsAsc.getFirst().getEffectiveFrom(), currentWeekStart, startOfWeek
        );
        int targetSeconds = FocusProgressionCalculator.sum(
                FocusProgressionCalculator.scaleWeekForDeload(
                        baseDays, FocusProgressionCalculator.DEFAULT_DELOAD_LOAD_PERCENT, settings.focusWorkSeconds()
                )
        );
        return new FocusDeloadWeekResponse(proposedWeekStart, targetSeconds, false);
    }

    private int[] computeWeekActualAndTarget(
            UUID userId,
            LocalDate weekStart,
            List<FocusTargetEntity> allTargetsAsc,
            Instant now
    ) {
        LocalDate weekEnd = weekStart.plusDays(6);
        List<FocusSessionEntity> workSessions = sessionRepository
                .findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
                        userId, FocusSessionKind.WORK, weekStart, weekEnd
                );
        int actual = 0;
        for (FocusSessionEntity session : workSessions) {
            if (session.getStatus() == FocusSessionStatus.CANCELLED) {
                continue;
            }
            actual += session.isActive() ? computeElapsedSeconds(session, now) : session.getActualSeconds();
        }

        int target = 0;
        for (LocalDate cursor = weekStart; !cursor.isAfter(weekEnd); cursor = cursor.plusDays(1)) {
            FocusTargetEntity effective = findEffectiveTarget(allTargetsAsc, cursor);
            if (effective != null) {
                target += effective.secondsFor(cursor.getDayOfWeek());
            }
        }
        return new int[]{actual, target};
    }

    private FocusTargetEntity findEffectiveTarget(List<FocusTargetEntity> targetsAsc, LocalDate date) {
        FocusTargetEntity match = null;
        for (FocusTargetEntity target : targetsAsc) {
            if (!target.getEffectiveFrom().isAfter(date)) {
                match = target;
            }
        }
        return match;
    }

    private FocusProgressionSuggestionResponse buildSuggestion(
            UUID userId,
            LocalDate weekStart,
            FocusProgressionSuggestionKind kind,
            int[] days
    ) {
        return new FocusProgressionSuggestionResponse(
                FocusProgressionCalculator.suggestionId(userId, weekStart, kind),
                kind,
                weekStart,
                days[0],
                days[1],
                days[2],
                days[3],
                days[4],
                days[5],
                days[6],
                FocusProgressionCalculator.sum(days)
        );
    }

    private int[] toDayArray(FocusTargetEntity entity) {
        return new int[]{
                entity.getMondaySeconds(),
                entity.getTuesdaySeconds(),
                entity.getWednesdaySeconds(),
                entity.getThursdaySeconds(),
                entity.getFridaySeconds(),
                entity.getSaturdaySeconds(),
                entity.getSundaySeconds()
        };
    }

    private LocalDate resolveWeekStart(LocalDate date, WeekStartDay weekStartDay) {
        DayOfWeek startOfWeek = weekStartDay == WeekStartDay.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
        return date.with(TemporalAdjusters.previousOrSame(startOfWeek));
    }

    private int resolvePlannedSecondsForDate(
            LocalDate date,
            List<FocusTargetEntity> targetsDesc,
            Map<LocalDate, Integer> plannedFocusFromBlocks
    ) {
        for (FocusTargetEntity target : targetsDesc) {
            if (!target.getEffectiveFrom().isAfter(date)) {
                return target.secondsFor(date.getDayOfWeek());
            }
        }
        return plannedFocusFromBlocks.getOrDefault(date, 0);
    }

    int computeElapsedSeconds(FocusSessionEntity entity, Instant now) {
        Instant effectiveEnd = entity.getStatus() == FocusSessionStatus.PAUSED && entity.getPausedAt() != null
                ? entity.getPausedAt()
                : now;
        long total = Duration.between(entity.getStartedAt(), effectiveEnd).getSeconds() - entity.getPausedSeconds();
        return (int) Math.max(0, total);
    }

    private Map<UUID, String> resolveTaskTitles(UUID userId, List<FocusSessionEntity> sessions) {
        Map<UUID, String> map = new HashMap<>();
        for (FocusSessionEntity session : sessions) {
            UUID taskId = session.getTaskId();
            if (taskId != null && !map.containsKey(taskId)) {
                taskService.findById(userId, taskId).ifPresent(t -> map.put(taskId, t.title()));
            }
        }
        return map;
    }

    private String resolveTaskTitle(UUID userId, UUID taskId, Map<UUID, String> cache) {
        if (taskId == null) {
            return null;
        }
        if (cache.containsKey(taskId)) {
            return cache.get(taskId);
        }
        return taskService.findById(userId, taskId).map(TaskResponse::title).orElse(null);
    }

    private Map<UUID, String> resolvePlanItemTitles(UUID userId, List<FocusSessionEntity> sessions) {
        Map<UUID, String> map = new HashMap<>();
        for (FocusSessionEntity session : sessions) {
            UUID planItemId = session.getPlanItemId();
            if (planItemId != null && !map.containsKey(planItemId)) {
                planItemService.findById(userId, planItemId).ifPresent(p -> map.put(planItemId, p.title()));
            }
        }
        return map;
    }

    private String resolvePlanItemTitle(UUID userId, UUID planItemId, Map<UUID, String> cache) {
        if (planItemId == null) {
            return null;
        }
        if (cache.containsKey(planItemId)) {
            return cache.get(planItemId);
        }
        return planItemService.findById(userId, planItemId).map(PlanItemResponse::title).orElse(null);
    }

    private void ensureNotEndingInFuture(Instant endedAt, Instant now) {
        if (endedAt.isAfter(now)) {
            throw new InvalidRequestException(
                    "SESSION_IN_FUTURE",
                    "Focus session cannot end in the future",
                    List.of(new ValidationFieldError("startTime", "SESSION_IN_FUTURE", "Focus session cannot end in the future"))
            );
        }
    }

    private FocusSessionResponse toResponse(
            FocusSessionEntity entity,
            String taskTitle,
            String planItemTitle,
            Instant serverTime
    ) {
        int actual = entity.isActive() ? computeElapsedSeconds(entity, serverTime) : entity.getActualSeconds();
        return new FocusSessionResponse(
                entity.getId(),
                entity.getKind(),
                entity.getStatus(),
                entity.getSessionDate(),
                entity.getStartedAt(),
                entity.getPausedAt(),
                entity.getEndedAt(),
                entity.getPausedSeconds(),
                entity.getPlannedSeconds(),
                actual,
                entity.getTaskId(),
                taskTitle,
                entity.getPlanItemId(),
                planItemTitle,
                entity.getNote(),
                serverTime
        );
    }

    private FocusTargetResponse toTargetResponse(FocusTargetEntity entity, boolean deloadWeek) {
        return new FocusTargetResponse(
                entity.getId(),
                entity.getEffectiveFrom(),
                true,
                entity.getMondaySeconds(),
                entity.getTuesdaySeconds(),
                entity.getWednesdaySeconds(),
                entity.getThursdaySeconds(),
                entity.getFridaySeconds(),
                entity.getSaturdaySeconds(),
                entity.getSundaySeconds(),
                entity.weeklyTotalSeconds(),
                entity.getPeakDaySeconds(),
                deloadWeek
        );
    }

    private void recalculateLinkedPlanItem(UUID userId, UUID planItemId) {
        if (planItemId == null) {
            return;
        }
        PlanItemResponse item = planItemService.findById(userId, planItemId).orElse(null);
        if (item == null) {
            return;
        }

        List<FocusSessionEntity> workSessions = sessionRepository
                .findByUserIdAndPlanItemIdAndKind(userId, planItemId, FocusSessionKind.WORK);

        boolean hasActive = workSessions.stream().anyMatch(FocusSessionEntity::isActive);
        List<FocusSessionEntity> recorded = workSessions.stream()
                .filter(s -> s.getStatus() == FocusSessionStatus.COMPLETED
                        || s.getStatus() == FocusSessionStatus.ENDED_EARLY)
                .toList();

        Integer totalActual = recorded.isEmpty()
                ? null
                : recorded.stream().mapToInt(FocusSessionEntity::getActualSeconds).sum();

        PlanItemStatus nextStatus = resolvePlanItemStatus(hasActive, totalActual, item.durationSeconds());
        planItemService.syncExecutionProgress(userId, planItemId, nextStatus, totalActual);
    }

    private PlanItemStatus resolvePlanItemStatus(boolean hasActive, Integer totalActual, int plannedDurationSeconds) {
        if (hasActive) {
            return PlanItemStatus.RUNNING;
        }
        if (totalActual != null && totalActual >= plannedDurationSeconds) {
            return PlanItemStatus.DONE;
        }
        return PlanItemStatus.PLANNED;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
