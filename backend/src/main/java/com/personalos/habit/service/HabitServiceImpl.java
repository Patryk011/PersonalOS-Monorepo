package com.personalos.habit.service;

import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.fitness.model.WorkoutEntity;
import com.personalos.fitness.model.WorkoutStatus;
import com.personalos.fitness.repository.WorkoutRepository;
import com.personalos.focus.model.FocusDeloadWeekEntity;
import com.personalos.focus.model.FocusSessionEntity;
import com.personalos.focus.model.FocusSessionKind;
import com.personalos.focus.model.FocusSessionStatus;
import com.personalos.focus.model.FocusTargetEntity;
import com.personalos.focus.repository.FocusDeloadWeekRepository;
import com.personalos.focus.repository.FocusSessionRepository;
import com.personalos.focus.repository.FocusTargetRepository;
import com.personalos.focus.service.FocusProgressionCalculator;
import com.personalos.habit.dto.HabitDayResponse;
import com.personalos.habit.dto.HabitResponse;
import com.personalos.habit.dto.SaveHabitRequest;
import com.personalos.habit.dto.SetHabitDayRequest;
import com.personalos.habit.model.HabitDayEntryEntity;
import com.personalos.habit.model.HabitDayEntryStatus;
import com.personalos.habit.model.HabitDayStatus;
import com.personalos.habit.model.HabitEntity;
import com.personalos.habit.model.HabitScheduleEntity;
import com.personalos.habit.model.HabitSource;
import com.personalos.habit.repository.HabitDayEntryRepository;
import com.personalos.habit.repository.HabitRepository;
import com.personalos.habit.repository.HabitScheduleRepository;
import com.personalos.meditation.model.MeditationSessionEntity;
import com.personalos.meditation.model.MeditationSessionStatus;
import com.personalos.meditation.repository.MeditationSessionRepository;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HabitServiceImpl implements HabitService {

    static final long MAX_RANGE_DAYS = 31;

    private final HabitRepository habitRepository;
    private final HabitScheduleRepository scheduleRepository;
    private final HabitDayEntryRepository dayEntryRepository;
    private final FocusSessionRepository focusSessionRepository;
    private final FocusTargetRepository focusTargetRepository;
    private final FocusDeloadWeekRepository focusDeloadWeekRepository;
    private final MeditationSessionRepository meditationSessionRepository;
    private final WorkoutRepository workoutRepository;
    private final AccountService accountService;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public List<HabitResponse> listHabits(UUID userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        if (ChronoUnit.DAYS.between(from, to) + 1 > MAX_RANGE_DAYS) {
            throw new InvalidRequestException(
                    "DATE_RANGE_TOO_LARGE",
                    "Date range cannot exceed " + MAX_RANGE_DAYS + " days"
            );
        }

        List<HabitEntity> habits = habitRepository.findByUserIdOrderByCreatedAtAscIdAsc(userId);
        if (habits.isEmpty()) {
            return List.of();
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = todayFor(settings);
        return buildHabitResponses(userId, habits, settings, today, from, to);
    }

    @Override
    @Transactional
    public HabitResponse createHabit(UUID userId, SaveHabitRequest request) {
        short mask = validateAndToMask(request.scheduledDays());
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        HabitEntity habit = new HabitEntity(
                UUID.randomUUID(),
                userId,
                request.name().trim(),
                request.source(),
                today,
                now
        );
        habitRepository.save(habit);

        HabitScheduleEntity schedule = new HabitScheduleEntity(
                UUID.randomUUID(),
                habit.getId(),
                today,
                mask,
                now
        );
        scheduleRepository.save(schedule);

        return buildSingleHabitResponse(userId, habit, List.of(schedule), List.of(), settings, today, today);
    }

    @Override
    @Transactional
    public HabitResponse updateHabit(UUID userId, UUID habitId, SaveHabitRequest request) {
        short newMask = validateAndToMask(request.scheduledDays());
        HabitEntity habit = requireOwnedHabit(userId, habitId);
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        habit.setName(request.name().trim());
        habit.setSource(request.source());
        habit.setUpdatedAt(now);
        habitRepository.save(habit);

        List<HabitScheduleEntity> schedules = new ArrayList<>(
                scheduleRepository.findByHabitIdOrderByEffectiveFromAsc(habitId)
        );
        HabitScheduleEntity todaySchedule = schedules.stream()
                .filter(s -> s.getEffectiveFrom().equals(today))
                .findFirst()
                .orElse(null);

        if (todaySchedule != null) {
            todaySchedule.setScheduledDaysMask(newMask);
            scheduleRepository.save(todaySchedule);
        } else {
            HabitScheduleEntity currentEffective = findEffectiveSchedule(schedules, today);
            if (currentEffective == null || currentEffective.getScheduledDaysMask() != newMask) {
                HabitScheduleEntity created = new HabitScheduleEntity(
                        UUID.randomUUID(),
                        habitId,
                        today,
                        newMask,
                        now
                );
                scheduleRepository.save(created);
                schedules.add(created);
                schedules.sort((a, b) -> a.getEffectiveFrom().compareTo(b.getEffectiveFrom()));
            }
        }

        List<HabitDayEntryEntity> entries = dayEntryRepository.findByHabitIdOrderByEntryDateAsc(habitId);
        return buildSingleHabitResponse(userId, habit, schedules, entries, settings, today, today);
    }

    @Override
    @Transactional
    public void deleteHabit(UUID userId, UUID habitId) {
        HabitEntity habit = requireOwnedHabit(userId, habitId);
        habitRepository.delete(habit);
    }

    @Override
    @Transactional
    public HabitResponse setHabitDay(UUID userId, UUID habitId, LocalDate date, SetHabitDayRequest request) {
        HabitEntity habit = requireOwnedHabit(userId, habitId);
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate today = now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        List<HabitScheduleEntity> schedules = scheduleRepository.findByHabitIdOrderByEffectiveFromAsc(habitId);
        validateMarkableDay(habit, schedules, date, today);

        if (request.status() == HabitDayEntryStatus.DONE && habit.getSource() != HabitSource.MANUAL) {
            throw new InvalidRequestException(
                    "HABIT_AUTO_COMPLETION_ONLY",
                    "Only manual habits can be marked as DONE",
                    List.of(new ValidationFieldError("status", "AUTO_COMPLETION_ONLY", "Automatic habits complete from their linked module"))
            );
        }

        HabitDayEntryEntity entry = dayEntryRepository.findByHabitIdAndEntryDate(habitId, date)
                .orElseGet(() -> new HabitDayEntryEntity(UUID.randomUUID(), habitId, date, request.status(), now));
        entry.setStatus(request.status());
        entry.setUpdatedAt(now);
        dayEntryRepository.saveAndFlush(entry);

        List<HabitDayEntryEntity> entries = dayEntryRepository.findByHabitIdOrderByEntryDateAsc(habitId);
        return buildSingleHabitResponse(userId, habit, schedules, entries, settings, today, date);
    }

    @Override
    @Transactional
    public HabitResponse clearHabitDay(UUID userId, UUID habitId, LocalDate date) {
        HabitEntity habit = requireOwnedHabit(userId, habitId);
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = todayFor(settings);

        List<HabitScheduleEntity> schedules = scheduleRepository.findByHabitIdOrderByEffectiveFromAsc(habitId);
        validateMarkableDay(habit, schedules, date, today);

        dayEntryRepository.deleteByHabitIdAndEntryDate(habitId, date);
        dayEntryRepository.flush();

        List<HabitDayEntryEntity> entries = dayEntryRepository.findByHabitIdOrderByEntryDateAsc(habitId);
        return buildSingleHabitResponse(userId, habit, schedules, entries, settings, today, date);
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> listPendingHabitNamesForDate(UUID userId, LocalDate date) {
        List<HabitEntity> habits = habitRepository.findByUserIdOrderByCreatedAtAscIdAsc(userId);
        if (habits.isEmpty()) {
            return List.of();
        }
        UserSettingsResponse settings = accountService.getSettings(userId);
        List<UUID> habitIds = habits.stream().map(HabitEntity::getId).toList();
        Map<UUID, List<HabitScheduleEntity>> schedulesByHabit = groupSchedules(
                scheduleRepository.findByHabitIdInOrderByEffectiveFromAsc(habitIds)
        );
        Map<UUID, Map<LocalDate, HabitDayEntryStatus>> entriesByHabit = groupEntries(
                dayEntryRepository.findByHabitIdInOrderByEntryDateAsc(habitIds)
        );
        AutoCompletionContext auto = loadAutoCompletion(userId, habits, settings, date, date);

        List<String> pending = new ArrayList<>();
        for (HabitEntity habit : habits) {
            List<HabitScheduleEntity> schedules = schedulesByHabit.getOrDefault(habit.getId(), List.of());
            Map<LocalDate, HabitDayEntryStatus> entries = entriesByHabit.getOrDefault(habit.getId(), Map.of());
            HabitDayStatus status = resolveDayStatus(habit, schedules, entries, auto, date, date);
            if (status == HabitDayStatus.PENDING) {
                pending.add(habit.getName());
            }
        }
        return pending;
    }

    private HabitEntity requireOwnedHabit(UUID userId, UUID habitId) {
        return habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("HABIT_NOT_FOUND", "Habit not found"));
    }

    private LocalDate todayFor(UserSettingsResponse settings) {
        return clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
    }

    private short validateAndToMask(List<Integer> scheduledDays) {
        Set<Integer> unique = new HashSet<>(scheduledDays);
        if (unique.size() != scheduledDays.size()) {
            throw new InvalidRequestException(
                    "DUPLICATE_SCHEDULED_DAY",
                    "Scheduled days must not contain duplicates",
                    List.of(new ValidationFieldError("scheduledDays", "DUPLICATE", "Scheduled days must be unique"))
            );
        }
        return HabitScheduleEntity.toMask(unique);
    }

    private void validateMarkableDay(
            HabitEntity habit,
            List<HabitScheduleEntity> schedules,
            LocalDate date,
            LocalDate today
    ) {
        if (date.isBefore(habit.getStartDate())) {
            throw new InvalidRequestException(
                    "HABIT_DAY_BEFORE_START",
                    "Cannot mark a date before the habit start date"
            );
        }
        if (date.isAfter(today)) {
            throw new InvalidRequestException(
                    "HABIT_DAY_IN_FUTURE",
                    "Cannot mark a future date"
            );
        }
        HabitScheduleEntity effective = findEffectiveSchedule(schedules, date);
        if (effective == null || !effective.includesDayOfWeek(date.getDayOfWeek().getValue())) {
            throw new InvalidRequestException(
                    "HABIT_DAY_NOT_SCHEDULED",
                    "This habit is not scheduled on " + date
            );
        }
    }

    private List<HabitResponse> buildHabitResponses(
            UUID userId,
            List<HabitEntity> habits,
            UserSettingsResponse settings,
            LocalDate today,
            LocalDate rangeFrom,
            LocalDate rangeTo
    ) {
        List<UUID> habitIds = habits.stream().map(HabitEntity::getId).toList();
        Map<UUID, List<HabitScheduleEntity>> schedulesByHabit = groupSchedules(
                scheduleRepository.findByHabitIdInOrderByEffectiveFromAsc(habitIds)
        );
        Map<UUID, Map<LocalDate, HabitDayEntryStatus>> entriesByHabit = groupEntries(
                dayEntryRepository.findByHabitIdInOrderByEntryDateAsc(habitIds)
        );

        LocalDate evalStart = earliestDate(habits, rangeFrom);
        LocalDate evalEnd = rangeTo.isAfter(today) ? rangeTo : today;
        AutoCompletionContext auto = loadAutoCompletion(userId, habits, settings, evalStart, evalEnd);

        List<HabitResponse> result = new ArrayList<>(habits.size());
        for (HabitEntity habit : habits) {
            List<HabitScheduleEntity> schedules = schedulesByHabit.getOrDefault(habit.getId(), List.of());
            Map<LocalDate, HabitDayEntryStatus> entries = entriesByHabit.getOrDefault(habit.getId(), Map.of());
            result.add(toHabitResponse(habit, schedules, entries, auto, today, rangeFrom, rangeTo));
        }
        return result;
    }

    private HabitResponse buildSingleHabitResponse(
            UUID userId,
            HabitEntity habit,
            List<HabitScheduleEntity> schedules,
            List<HabitDayEntryEntity> entriesList,
            UserSettingsResponse settings,
            LocalDate today,
            LocalDate singleDay
    ) {
        Map<LocalDate, HabitDayEntryStatus> entries = new HashMap<>(entriesList.size());
        for (HabitDayEntryEntity entry : entriesList) {
            entries.put(entry.getEntryDate(), entry.getStatus());
        }
        LocalDate evalStart = habit.getStartDate().isBefore(singleDay) ? habit.getStartDate() : singleDay;
        LocalDate evalEnd = singleDay.isAfter(today) ? singleDay : today;
        AutoCompletionContext auto = loadAutoCompletion(userId, List.of(habit), settings, evalStart, evalEnd);
        return toHabitResponse(habit, schedules, entries, auto, today, singleDay, singleDay);
    }

    private HabitResponse toHabitResponse(
            HabitEntity habit,
            List<HabitScheduleEntity> schedules,
            Map<LocalDate, HabitDayEntryStatus> entries,
            AutoCompletionContext auto,
            LocalDate today,
            LocalDate rangeFrom,
            LocalDate rangeTo
    ) {
        int running = 0;
        int best = 0;
        for (LocalDate cursor = habit.getStartDate(); !cursor.isAfter(today); cursor = cursor.plusDays(1)) {
            HabitDayStatus status = resolveDayStatus(habit, schedules, entries, auto, cursor, today);
            if (status == HabitDayStatus.DONE) {
                running++;
                if (running > best) {
                    best = running;
                }
            } else if (status == HabitDayStatus.MISSED) {
                running = 0;
            }
        }

        int dayCount = (int) ChronoUnit.DAYS.between(rangeFrom, rangeTo) + 1;
        List<HabitDayResponse> days = new ArrayList<>(dayCount);
        for (LocalDate cursor = rangeFrom; !cursor.isAfter(rangeTo); cursor = cursor.plusDays(1)) {
            days.add(new HabitDayResponse(
                    cursor,
                    resolveDayStatus(habit, schedules, entries, auto, cursor, today)
            ));
        }

        HabitScheduleEntity currentSchedule = findEffectiveSchedule(schedules, today);
        if (currentSchedule == null && !schedules.isEmpty()) {
            currentSchedule = schedules.getLast();
        }
        List<Integer> scheduledDays = currentSchedule != null ? currentSchedule.toScheduledDaysList() : List.of();

        return new HabitResponse(
                habit.getId(),
                habit.getName(),
                habit.getSource(),
                scheduledDays,
                habit.getStartDate(),
                running,
                best,
                days
        );
    }

    private HabitDayStatus resolveDayStatus(
            HabitEntity habit,
            List<HabitScheduleEntity> schedules,
            Map<LocalDate, HabitDayEntryStatus> entries,
            AutoCompletionContext auto,
            LocalDate date,
            LocalDate today
    ) {
        if (date.isBefore(habit.getStartDate())) {
            return HabitDayStatus.OFF;
        }
        HabitScheduleEntity effective = findEffectiveSchedule(schedules, date);
        if (effective == null || !effective.includesDayOfWeek(date.getDayOfWeek().getValue())) {
            return HabitDayStatus.OFF;
        }

        HabitDayEntryStatus explicit = entries.get(date);
        if (habit.getSource() == HabitSource.MANUAL) {
            if (explicit == HabitDayEntryStatus.DONE) {
                return HabitDayStatus.DONE;
            }
            if (explicit == HabitDayEntryStatus.SKIPPED) {
                return HabitDayStatus.SKIPPED;
            }
        } else {
            if (auto.isCompleted(habit.getSource(), date)) {
                return HabitDayStatus.DONE;
            }
            if (explicit == HabitDayEntryStatus.SKIPPED) {
                return HabitDayStatus.SKIPPED;
            }
        }

        return date.isBefore(today) ? HabitDayStatus.MISSED : HabitDayStatus.PENDING;
    }

    private HabitScheduleEntity findEffectiveSchedule(List<HabitScheduleEntity> schedulesAsc, LocalDate date) {
        HabitScheduleEntity match = null;
        for (HabitScheduleEntity schedule : schedulesAsc) {
            if (!schedule.getEffectiveFrom().isAfter(date)) {
                match = schedule;
            } else {
                break;
            }
        }
        return match;
    }

    private Map<UUID, List<HabitScheduleEntity>> groupSchedules(List<HabitScheduleEntity> all) {
        Map<UUID, List<HabitScheduleEntity>> map = new HashMap<>();
        for (HabitScheduleEntity schedule : all) {
            map.computeIfAbsent(schedule.getHabitId(), ignored -> new ArrayList<>()).add(schedule);
        }
        return map;
    }

    private Map<UUID, Map<LocalDate, HabitDayEntryStatus>> groupEntries(List<HabitDayEntryEntity> all) {
        Map<UUID, Map<LocalDate, HabitDayEntryStatus>> map = new HashMap<>();
        for (HabitDayEntryEntity entry : all) {
            map.computeIfAbsent(entry.getHabitId(), ignored -> new HashMap<>())
                    .put(entry.getEntryDate(), entry.getStatus());
        }
        return map;
    }

    private LocalDate earliestDate(List<HabitEntity> habits, LocalDate fallback) {
        LocalDate earliest = fallback;
        for (HabitEntity habit : habits) {
            if (habit.getStartDate().isBefore(earliest)) {
                earliest = habit.getStartDate();
            }
        }
        return earliest;
    }

    private AutoCompletionContext loadAutoCompletion(
            UUID userId,
            List<HabitEntity> habits,
            UserSettingsResponse settings,
            LocalDate from,
            LocalDate to
    ) {
        EnumSet<HabitSource> sources = EnumSet.noneOf(HabitSource.class);
        for (HabitEntity habit : habits) {
            sources.add(habit.getSource());
        }

        Map<LocalDate, Integer> focusSecondsByDate = Map.of();
        Map<LocalDate, Integer> focusCountByDate = Map.of();
        List<FocusTargetEntity> focusTargetsAsc = List.of();
        Map<LocalDate, Integer> focusDeloadByWeekStart = Map.of();
        if (sources.contains(HabitSource.FOCUS)) {
            List<FocusSessionEntity> workSessions = focusSessionRepository
                    .findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
                            userId, FocusSessionKind.WORK, from, to
                    );
            Map<LocalDate, Integer> seconds = new HashMap<>();
            Map<LocalDate, Integer> counts = new HashMap<>();
            for (FocusSessionEntity session : workSessions) {
                if (session.getStatus() == FocusSessionStatus.COMPLETED
                        || session.getStatus() == FocusSessionStatus.ENDED_EARLY) {
                    seconds.merge(session.getSessionDate(), session.getActualSeconds(), Integer::sum);
                    counts.merge(session.getSessionDate(), 1, Integer::sum);
                }
            }
            focusSecondsByDate = seconds;
            focusCountByDate = counts;
            focusTargetsAsc = focusTargetRepository.findByUserIdOrderByEffectiveFromAsc(userId);
            Map<LocalDate, Integer> deloads = new HashMap<>();
            for (FocusDeloadWeekEntity deload : focusDeloadWeekRepository.findByUserIdOrderByWeekStartDateAsc(userId)) {
                deloads.put(deload.getWeekStartDate(), deload.getLoadPercent());
            }
            focusDeloadByWeekStart = deloads;
        }

        Set<LocalDate> meditationCompletedDates = Set.of();
        if (sources.contains(HabitSource.MEDITATION)) {
            List<MeditationSessionEntity> meditations = meditationSessionRepository
                    .findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(userId, from, to);
            Set<LocalDate> dates = new HashSet<>();
            for (MeditationSessionEntity session : meditations) {
                if (session.getStatus() == MeditationSessionStatus.COMPLETED) {
                    dates.add(session.getSessionDate());
                }
            }
            meditationCompletedDates = dates;
        }

        Set<LocalDate> workoutCompletedDates = Set.of();
        if (sources.contains(HabitSource.WORKOUT)) {
            List<WorkoutEntity> workouts = workoutRepository
                    .findByUserIdAndStatusAndWorkoutDateBetween(userId, WorkoutStatus.COMPLETED, from, to);
            Set<LocalDate> dates = new HashSet<>(workouts.size());
            for (WorkoutEntity workout : workouts) {
                dates.add(workout.getWorkoutDate());
            }
            workoutCompletedDates = dates;
        }

        return new AutoCompletionContext(
                focusSecondsByDate,
                focusCountByDate,
                focusTargetsAsc,
                focusDeloadByWeekStart,
                settings.weekStartsOn(),
                settings.focusWorkSeconds(),
                meditationCompletedDates,
                workoutCompletedDates
        );
    }

    private static final class AutoCompletionContext {

        private final Map<LocalDate, Integer> focusSecondsByDate;
        private final Map<LocalDate, Integer> focusCountByDate;
        private final List<FocusTargetEntity> focusTargetsAsc;
        private final Map<LocalDate, Integer> focusDeloadByWeekStart;
        private final WeekStartDay weekStartsOn;
        private final int focusWorkSeconds;
        private final Set<LocalDate> meditationCompletedDates;
        private final Set<LocalDate> workoutCompletedDates;

        private AutoCompletionContext(
                Map<LocalDate, Integer> focusSecondsByDate,
                Map<LocalDate, Integer> focusCountByDate,
                List<FocusTargetEntity> focusTargetsAsc,
                Map<LocalDate, Integer> focusDeloadByWeekStart,
                WeekStartDay weekStartsOn,
                int focusWorkSeconds,
                Set<LocalDate> meditationCompletedDates,
                Set<LocalDate> workoutCompletedDates
        ) {
            this.focusSecondsByDate = focusSecondsByDate;
            this.focusCountByDate = focusCountByDate;
            this.focusTargetsAsc = focusTargetsAsc;
            this.focusDeloadByWeekStart = focusDeloadByWeekStart;
            this.weekStartsOn = weekStartsOn;
            this.focusWorkSeconds = focusWorkSeconds;
            this.meditationCompletedDates = meditationCompletedDates;
            this.workoutCompletedDates = workoutCompletedDates;
        }

        boolean isCompleted(HabitSource source, LocalDate date) {
            return switch (source) {
                case MANUAL -> false;
                case FOCUS -> isFocusCompleted(date);
                case MEDITATION -> meditationCompletedDates.contains(date);
                case WORKOUT -> workoutCompletedDates.contains(date);
            };
        }

        private boolean isFocusCompleted(LocalDate date) {
            int targetSeconds = resolveFocusTargetSeconds(date);
            if (targetSeconds > 0) {
                return focusSecondsByDate.getOrDefault(date, 0) >= targetSeconds;
            }
            return focusCountByDate.getOrDefault(date, 0) >= 1;
        }

        private int resolveFocusTargetSeconds(LocalDate date) {
            FocusTargetEntity effective = null;
            for (FocusTargetEntity target : focusTargetsAsc) {
                if (!target.getEffectiveFrom().isAfter(date)) {
                    effective = target;
                } else {
                    break;
                }
            }
            if (effective == null) {
                return 0;
            }
            int planned = effective.secondsFor(date.getDayOfWeek());
            if (planned <= 0) {
                return 0;
            }
            DayOfWeek startOfWeek = weekStartsOn == WeekStartDay.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
            LocalDate weekStart = date.with(TemporalAdjusters.previousOrSame(startOfWeek));
            Integer deloadPercent = focusDeloadByWeekStart.get(weekStart);
            if (deloadPercent != null) {
                planned = FocusProgressionCalculator.scaleDayForDeload(planned, deloadPercent, focusWorkSeconds);
            }
            return planned;
        }
    }
}
