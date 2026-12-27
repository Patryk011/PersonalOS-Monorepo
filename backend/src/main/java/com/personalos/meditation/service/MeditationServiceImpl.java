package com.personalos.meditation.service;

import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import com.personalos.dashboard.dto.DashboardMeditationSlot;
import com.personalos.dashboard.dto.DashboardMeditationSummary;
import com.personalos.dashboard.dto.MeditationSlotStatus;
import com.personalos.meditation.dto.FinishMeditationSessionRequest;
import com.personalos.meditation.dto.LogMeditationEntryRequest;
import com.personalos.meditation.dto.MeditationDayRegularityResponse;
import com.personalos.meditation.dto.MeditationOverviewResponse;
import com.personalos.meditation.dto.MeditationSessionResponse;
import com.personalos.meditation.dto.StartMeditationSessionRequest;
import com.personalos.meditation.dto.UpdateMeditationSessionRequest;
import com.personalos.meditation.model.MeditationSessionEntity;
import com.personalos.meditation.model.MeditationSessionStatus;
import com.personalos.meditation.model.MeditationTimeOfDay;
import com.personalos.meditation.repository.MeditationSessionRepository;
import com.personalos.planner.dto.PlanItemResponse;
import com.personalos.planner.service.PlanItemService;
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
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MeditationServiceImpl implements MeditationService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
    private static final LocalTime EVENING_CUTOFF = LocalTime.of(15, 0);
    private static final long MAX_HISTORY_DAYS = 93;

    private final MeditationSessionRepository sessionRepository;
    private final AccountService accountService;
    private final PlanItemService planItemService;
    private final Clock clock;

    @Override
    public MeditationOverviewResponse getOverview(UUID userId, LocalDate requestedDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(settings.timezone());
        LocalDate effectiveDate = requestedDate != null ? requestedDate : now.atZone(zone).toLocalDate();

        DayOfWeek startOfWeek = settings.weekStartsOn() == WeekStartDay.SUNDAY
                ? DayOfWeek.SUNDAY
                : DayOfWeek.MONDAY;
        LocalDate weekFrom = effectiveDate.with(TemporalAdjusters.previousOrSame(startOfWeek));
        LocalDate weekTo = weekFrom.plusDays(6);

        List<MeditationSessionEntity> weekSessions = sessionRepository
                .findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(userId, weekFrom, weekTo);
        List<PlanItemResponse> weekPlanItems = planItemService.getPlanItemsInRange(userId, weekFrom, weekTo)
                .stream()
                .filter(p -> p.type() == PlanItemType.MEDITATION)
                .toList();

        Map<LocalDate, List<MeditationSessionEntity>> sessionsByDate = weekSessions.stream()
                .collect(Collectors.groupingBy(MeditationSessionEntity::getSessionDate));
        Map<LocalDate, List<PlanItemResponse>> plansByDate = weekPlanItems.stream()
                .collect(Collectors.groupingBy(PlanItemResponse::date));

        List<MeditationDayRegularityResponse> weekDays = new ArrayList<>(7);
        DashboardMeditationSummary todaySummary = DashboardMeditationSummary.empty();
        int weekCompleted = 0;
        int weekActualSeconds = 0;

        for (LocalDate cursor = weekFrom; !cursor.isAfter(weekTo); cursor = cursor.plusDays(1)) {
            List<MeditationSessionEntity> daySessions = sessionsByDate.getOrDefault(cursor, List.of());
            List<PlanItemResponse> dayPlans = plansByDate.getOrDefault(cursor, List.of());
            DashboardMeditationSummary daySummary = buildDailySummary(daySessions, dayPlans, now);

            weekDays.add(new MeditationDayRegularityResponse(cursor, daySummary.morning(), daySummary.evening()));
            if (cursor.equals(effectiveDate)) {
                todaySummary = daySummary;
            }
            for (MeditationSessionEntity s : daySessions) {
                if (s.getStatus() == MeditationSessionStatus.COMPLETED) {
                    weekCompleted++;
                    weekActualSeconds += s.getActualSeconds();
                }
            }
        }

        MeditationSessionResponse active = sessionRepository.findByActiveUserId(userId)
                .map(s -> toResponse(s, now))
                .orElse(null);

        long allTimeSessions = sessionRepository.countByUserIdAndStatus(userId, MeditationSessionStatus.COMPLETED);
        long allTimeSeconds = sessionRepository.sumActualSecondsByUserIdAndStatus(userId, MeditationSessionStatus.COMPLETED);

        return new MeditationOverviewResponse(
                effectiveDate,
                now,
                active,
                todaySummary,
                weekFrom,
                weekTo,
                weekCompleted,
                weekActualSeconds,
                weekDays,
                allTimeSessions,
                allTimeSeconds
        );
    }

    @Override
    public DashboardMeditationSummary getDailySummary(UUID userId, LocalDate date) {
        Instant now = clock.instant();
        List<MeditationSessionEntity> sessions = sessionRepository
                .findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(userId, date, date);
        List<PlanItemResponse> planItems = planItemService.getPlanItemsForDate(userId, date)
                .stream()
                .filter(p -> p.type() == PlanItemType.MEDITATION)
                .toList();
        return buildDailySummary(sessions, planItems, now);
    }

    @Override
    public Optional<MeditationSessionResponse> getActiveSession(UUID userId) {
        Instant now = clock.instant();
        return sessionRepository.findByActiveUserId(userId).map(s -> toResponse(s, now));
    }

    @Override
    @Transactional
    public MeditationSessionResponse startSession(UUID userId, StartMeditationSessionRequest request) {
        Instant now = clock.instant();

        if (request.clientId() != null) {
            Optional<MeditationSessionEntity> existing = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                return toResponse(existing.get(), now);
            }
        }

        if (sessionRepository.findByActiveUserId(userId).isPresent()) {
            throw new ConflictException(
                    "ACTIVE_MEDITATION_EXISTS",
                    "A meditation session is already active. Finish or cancel it before starting another."
            );
        }

        if (request.planItemId() != null && planItemService.findById(userId, request.planItemId()).isEmpty()) {
            throw new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found");
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        int plannedSeconds = request.plannedSeconds() != null
                ? request.plannedSeconds()
                : settings.meditationDurationSeconds();
        LocalDate sessionDate = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        MeditationSessionEntity entity = new MeditationSessionEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                request.timeOfDay(),
                MeditationSessionStatus.RUNNING,
                sessionDate,
                now,
                plannedSeconds,
                now
        );
        entity.setPlanItemId(request.planItemId());

        try {
            MeditationSessionEntity saved = sessionRepository.saveAndFlush(entity);
            recalculateLinkedPlanItem(userId, saved.getPlanItemId());
            log.atInfo()
                    .addKeyValue("userId", userId)
                    .addKeyValue("sessionId", saved.getId())
                    .addKeyValue("timeOfDay", saved.getTimeOfDay())
                    .log("Meditation session started");
            return toResponse(saved, now);
        } catch (DataIntegrityViolationException ex) {
            if (request.clientId() != null) {
                Optional<MeditationSessionEntity> replay = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
                if (replay.isPresent()) {
                    return toResponse(replay.get(), now);
                }
            }
            throw new ConflictException(
                    "ACTIVE_MEDITATION_EXISTS",
                    "A meditation session is already active. Finish or cancel it before starting another."
            );
        }
    }

    @Override
    @Transactional
    public MeditationSessionResponse pauseSession(UUID userId, UUID sessionId) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        Instant now = clock.instant();

        if (entity.getStatus() == MeditationSessionStatus.PAUSED) {
            return toResponse(entity, now);
        }
        if (entity.getStatus() != MeditationSessionStatus.RUNNING) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only a running meditation session can be paused");
        }

        entity.setStatus(MeditationSessionStatus.PAUSED);
        entity.setPausedAt(now);
        entity.setUpdatedAt(now);
        return toResponse(sessionRepository.save(entity), now);
    }

    @Override
    @Transactional
    public MeditationSessionResponse resumeSession(UUID userId, UUID sessionId) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        Instant now = clock.instant();

        if (entity.getStatus() == MeditationSessionStatus.RUNNING) {
            return toResponse(entity, now);
        }
        if (entity.getStatus() != MeditationSessionStatus.PAUSED) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only a paused meditation session can be resumed");
        }

        int addedPause = entity.getPausedAt() != null
                ? (int) Math.max(0, Duration.between(entity.getPausedAt(), now).getSeconds())
                : 0;
        entity.setPausedSeconds(entity.getPausedSeconds() + addedPause);
        entity.setPausedAt(null);
        entity.setStatus(MeditationSessionStatus.RUNNING);
        entity.setUpdatedAt(now);
        return toResponse(sessionRepository.save(entity), now);
    }

    @Override
    @Transactional
    public MeditationSessionResponse finishSession(UUID userId, UUID sessionId, FinishMeditationSessionRequest request) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        Instant now = clock.instant();

        if (!entity.isActive()) {
            throw new ConflictException("INVALID_SESSION_STATE", "Meditation session is already finished");
        }

        if (entity.getStatus() == MeditationSessionStatus.PAUSED && entity.getPausedAt() != null) {
            int addedPause = (int) Math.max(0, Duration.between(entity.getPausedAt(), now).getSeconds());
            entity.setPausedSeconds(entity.getPausedSeconds() + addedPause);
            entity.setPausedAt(null);
        }

        int actualSeconds = request != null && request.actualSeconds() != null
                ? request.actualSeconds()
                : computeElapsedSeconds(entity, now);

        entity.setStatus(MeditationSessionStatus.COMPLETED);
        entity.setActiveUserId(null);
        entity.setEndedAt(now);
        entity.setActualSeconds(actualSeconds);
        if (request != null && request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }
        entity.setUpdatedAt(now);

        MeditationSessionEntity saved = sessionRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        log.atInfo()
                .addKeyValue("userId", userId)
                .addKeyValue("sessionId", saved.getId())
                .addKeyValue("timeOfDay", saved.getTimeOfDay())
                .addKeyValue("actualSeconds", saved.getActualSeconds())
                .log("Meditation session completed");
        return toResponse(saved, now);
    }

    @Override
    @Transactional
    public MeditationSessionResponse cancelSession(UUID userId, UUID sessionId) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        Instant now = clock.instant();

        if (!entity.isActive()) {
            throw new ConflictException("INVALID_SESSION_STATE", "Only an active meditation session can be cancelled");
        }

        entity.setStatus(MeditationSessionStatus.CANCELLED);
        entity.setActiveUserId(null);
        entity.setPausedAt(null);
        entity.setEndedAt(now);
        entity.setActualSeconds(0);
        entity.setUpdatedAt(now);
        MeditationSessionEntity saved = sessionRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toResponse(saved, now);
    }

    @Override
    @Transactional
    public MeditationSessionResponse logEntry(UUID userId, LogMeditationEntryRequest request) {
        Instant now = clock.instant();

        if (request.clientId() != null) {
            Optional<MeditationSessionEntity> existing = sessionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                return toResponse(existing.get(), now);
            }
        }

        if (request.planItemId() != null && planItemService.findById(userId, request.planItemId()).isEmpty()) {
            throw new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Linked plan item not found");
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        ZoneId zone = ZoneId.of(settings.timezone());
        LocalTime defaultTime = request.timeOfDay() == MeditationTimeOfDay.MORNING
                ? LocalTime.of(7, 0)
                : LocalTime.of(21, 30);
        LocalTime startLocal = request.startTime() != null ? LocalTime.parse(request.startTime(), HH_MM) : defaultTime;
        Instant startedAt = request.date().atTime(startLocal).atZone(zone).toInstant();

        int planned = settings.meditationDurationSeconds();
        int actual = request.skipped() ? 0 : (request.actualSeconds() != null ? request.actualSeconds() : planned);
        MeditationSessionStatus status = request.skipped()
                ? MeditationSessionStatus.SKIPPED
                : MeditationSessionStatus.COMPLETED;

        MeditationSessionEntity entity = new MeditationSessionEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                request.timeOfDay(),
                status,
                request.date(),
                startedAt,
                planned,
                now
        );
        entity.setPlanItemId(request.planItemId());
        entity.setEndedAt(startedAt.plusSeconds(actual));
        entity.setActualSeconds(actual);
        entity.setNote(trimToNull(request.note()));
        MeditationSessionEntity saved = sessionRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toResponse(saved, now);
    }

    @Override
    public List<MeditationSessionResponse> listSessions(UUID userId, LocalDate from, LocalDate to) {
        Instant now = clock.instant();
        ZoneId zone = ZoneId.of(accountService.getSettings(userId).timezone());
        LocalDate today = now.atZone(zone).toLocalDate();
        LocalDate effectiveTo = to != null ? to : today;
        LocalDate effectiveFrom = from != null ? from : effectiveTo.minusDays(30);

        if (effectiveTo.isBefore(effectiveFrom)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        if (ChronoUnit.DAYS.between(effectiveFrom, effectiveTo) + 1 > MAX_HISTORY_DAYS) {
            throw new InvalidRequestException("DATE_RANGE_TOO_LARGE", "Date range cannot exceed " + MAX_HISTORY_DAYS + " days");
        }

        return sessionRepository.findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(userId, effectiveFrom, effectiveTo)
                .stream()
                .filter(s -> s.getStatus() != MeditationSessionStatus.CANCELLED)
                .map(s -> toResponse(s, now))
                .toList();
    }

    @Override
    @Transactional
    public MeditationSessionResponse updateSession(UUID userId, UUID sessionId, UpdateMeditationSessionRequest request) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        Instant now = clock.instant();

        if (request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }
        if (request.actualSeconds() != null && !entity.isActive() && entity.getStatus() == MeditationSessionStatus.COMPLETED) {
            entity.setActualSeconds(request.actualSeconds());
            entity.setEndedAt(entity.getStartedAt().plusSeconds(request.actualSeconds()));
        }
        entity.setUpdatedAt(now);
        MeditationSessionEntity saved = sessionRepository.saveAndFlush(entity);
        recalculateLinkedPlanItem(userId, saved.getPlanItemId());
        return toResponse(saved, now);
    }

    @Override
    @Transactional
    public void deleteSession(UUID userId, UUID sessionId) {
        MeditationSessionEntity entity = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("MEDITATION_SESSION_NOT_FOUND", "Meditation session not found"));
        UUID linkedPlanItemId = entity.getPlanItemId();
        sessionRepository.delete(entity);
        sessionRepository.flush();
        recalculateLinkedPlanItem(userId, linkedPlanItemId);
    }

    private DashboardMeditationSummary buildDailySummary(
            List<MeditationSessionEntity> sessions,
            List<PlanItemResponse> planItems,
            Instant now
    ) {
        PlanItemResponse morningPlan = findPlanSlot(planItems, MeditationTimeOfDay.MORNING);
        PlanItemResponse eveningPlan = findPlanSlot(planItems, MeditationTimeOfDay.EVENING);

        DashboardMeditationSlot morningSlot = buildSlot(sessions, MeditationTimeOfDay.MORNING, morningPlan, now);
        DashboardMeditationSlot eveningSlot = buildSlot(sessions, MeditationTimeOfDay.EVENING, eveningPlan, now);

        int plannedSeconds = 0;
        if (morningPlan != null) {
            plannedSeconds += morningPlan.durationSeconds();
        }
        if (eveningPlan != null) {
            plannedSeconds += eveningPlan.durationSeconds();
        }

        int actualSeconds = 0;
        for (MeditationSessionEntity s : sessions) {
            if (s.getStatus() == MeditationSessionStatus.COMPLETED) {
                actualSeconds += s.getActualSeconds();
            } else if (s.isActive()) {
                actualSeconds += computeElapsedSeconds(s, now);
            }
        }

        return new DashboardMeditationSummary(plannedSeconds, actualSeconds, morningSlot, eveningSlot);
    }

    private PlanItemResponse findPlanSlot(List<PlanItemResponse> planItems, MeditationTimeOfDay slot) {
        return planItems.stream()
                .filter(p -> classifySlot(p) == slot)
                .findFirst()
                .orElse(null);
    }

    private MeditationTimeOfDay classifySlot(PlanItemResponse item) {
        String lower = item.title().toLowerCase();
        if (lower.contains("evening") || lower.contains("night")) {
            return MeditationTimeOfDay.EVENING;
        }
        if (lower.contains("morning")) {
            return MeditationTimeOfDay.MORNING;
        }
        LocalTime start = LocalTime.parse(item.startTime(), HH_MM);
        return start.isBefore(EVENING_CUTOFF) ? MeditationTimeOfDay.MORNING : MeditationTimeOfDay.EVENING;
    }

    private DashboardMeditationSlot buildSlot(
            List<MeditationSessionEntity> sessions,
            MeditationTimeOfDay slot,
            PlanItemResponse planItem,
            Instant now
    ) {
        String plannedTime = planItem != null ? planItem.startTime() : null;

        List<MeditationSessionEntity> slotSessions = sessions.stream()
                .filter(s -> s.getTimeOfDay() == slot && s.getStatus() != MeditationSessionStatus.CANCELLED)
                .toList();

        int completedSeconds = slotSessions.stream()
                .filter(s -> s.getStatus() == MeditationSessionStatus.COMPLETED)
                .mapToInt(MeditationSessionEntity::getActualSeconds)
                .sum();
        if (completedSeconds > 0 || slotSessions.stream().anyMatch(s -> s.getStatus() == MeditationSessionStatus.COMPLETED)) {
            return new DashboardMeditationSlot(MeditationSlotStatus.DONE, plannedTime, completedSeconds);
        }

        Optional<MeditationSessionEntity> active = slotSessions.stream().filter(MeditationSessionEntity::isActive).findFirst();
        if (active.isPresent()) {
            return new DashboardMeditationSlot(MeditationSlotStatus.RUNNING, plannedTime, computeElapsedSeconds(active.get(), now));
        }

        boolean skipped = slotSessions.stream().anyMatch(s -> s.getStatus() == MeditationSessionStatus.SKIPPED)
                || (planItem != null && planItem.status() == PlanItemStatus.SKIPPED);
        if (skipped) {
            return new DashboardMeditationSlot(MeditationSlotStatus.SKIPPED, plannedTime, null);
        }

        if (planItem != null) {
            return new DashboardMeditationSlot(MeditationSlotStatus.PLANNED, plannedTime, null);
        }

        return DashboardMeditationSlot.unscheduled();
    }

    private int computeElapsedSeconds(MeditationSessionEntity entity, Instant now) {
        Instant effectiveEnd = entity.getStatus() == MeditationSessionStatus.PAUSED && entity.getPausedAt() != null
                ? entity.getPausedAt()
                : now;
        long total = Duration.between(entity.getStartedAt(), effectiveEnd).getSeconds() - entity.getPausedSeconds();
        return (int) Math.max(0, total);
    }

    private void recalculateLinkedPlanItem(UUID userId, UUID planItemId) {
        if (planItemId == null || planItemService.findById(userId, planItemId).isEmpty()) {
            return;
        }
        List<MeditationSessionEntity> sessions = sessionRepository.findByUserIdAndPlanItemId(userId, planItemId);
        boolean hasActive = sessions.stream().anyMatch(MeditationSessionEntity::isActive);
        List<MeditationSessionEntity> completed = sessions.stream()
                .filter(s -> s.getStatus() == MeditationSessionStatus.COMPLETED)
                .toList();
        boolean hasSkipped = sessions.stream().anyMatch(s -> s.getStatus() == MeditationSessionStatus.SKIPPED);

        Integer totalActual = completed.isEmpty()
                ? null
                : completed.stream().mapToInt(MeditationSessionEntity::getActualSeconds).sum();

        PlanItemStatus nextStatus = resolvePlanItemStatus(hasActive, !completed.isEmpty(), hasSkipped);
        planItemService.syncExecutionProgress(userId, planItemId, nextStatus, totalActual);
    }

    private PlanItemStatus resolvePlanItemStatus(boolean hasActive, boolean hasCompleted, boolean hasSkipped) {
        if (hasActive) {
            return PlanItemStatus.RUNNING;
        }
        if (hasCompleted) {
            return PlanItemStatus.DONE;
        }
        if (hasSkipped) {
            return PlanItemStatus.SKIPPED;
        }
        return PlanItemStatus.PLANNED;
    }

    private MeditationSessionResponse toResponse(MeditationSessionEntity entity, Instant serverTime) {
        int actual = entity.isActive() ? computeElapsedSeconds(entity, serverTime) : entity.getActualSeconds();
        return new MeditationSessionResponse(
                entity.getId(),
                entity.getTimeOfDay(),
                entity.getStatus(),
                entity.getSessionDate(),
                entity.getStartedAt(),
                entity.getPausedAt(),
                entity.getEndedAt(),
                entity.getPausedSeconds(),
                entity.getPlannedSeconds(),
                actual,
                entity.getPlanItemId(),
                entity.getNote(),
                serverTime
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
