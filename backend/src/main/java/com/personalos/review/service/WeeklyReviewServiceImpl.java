package com.personalos.review.service;

import com.personalos.common.model.TaskStatus;
import com.personalos.finance.dto.FinanceRangeTotals;
import com.personalos.finance.service.FinanceService;
import com.personalos.fitness.dto.FitnessOverviewResponse;
import com.personalos.fitness.service.FitnessService;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.service.FocusService;
import com.personalos.meditation.dto.MeditationOverviewResponse;
import com.personalos.meditation.service.MeditationService;
import com.personalos.planner.dto.CreateTaskRequest;
import com.personalos.planner.dto.TaskResponse;
import com.personalos.planner.dto.UpdateTaskRequest;
import com.personalos.planner.service.TaskService;
import com.personalos.review.dto.SaveWeeklyReviewRequest;
import com.personalos.review.dto.WeeklyReviewExpenseHighlight;
import com.personalos.review.dto.WeeklyReviewHistoryItem;
import com.personalos.review.dto.WeeklyReviewIncomeItem;
import com.personalos.review.dto.WeeklyReviewResponse;
import com.personalos.review.model.WeeklyReviewEntity;
import com.personalos.review.repository.WeeklyReviewRepository;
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
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WeeklyReviewServiceImpl implements WeeklyReviewService {

    private final WeeklyReviewRepository reviewRepository;
    private final AccountService accountService;
    private final FocusService focusService;
    private final MeditationService meditationService;
    private final FitnessService fitnessService;
    private final FinanceService financeService;
    private final TaskService taskService;
    private final Clock clock;

    @Override
    public WeeklyReviewResponse getReview(UUID userId, LocalDate requestedWeekStart) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate weekStart = resolveWeekStart(settings, requestedWeekStart);
        WeeklyReviewEntity saved = reviewRepository.findByUserIdAndWeekStartDate(userId, weekStart).orElse(null);
        return assembleReview(userId, weekStart, saved);
    }

    @Override
    @Transactional
    public WeeklyReviewResponse saveReview(UUID userId, LocalDate requestedWeekStart, SaveWeeklyReviewRequest request) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate weekStart = resolveWeekStart(settings, requestedWeekStart);
        Instant now = clock.instant();

        WeeklyReviewEntity entity = reviewRepository.findByUserIdAndWeekStartDate(userId, weekStart)
                .orElseGet(() -> new WeeklyReviewEntity(UUID.randomUUID(), userId, weekStart, now));

        if (request.wins() != null) {
            entity.setWins(trimToNull(request.wins()));
        }
        if (request.difficulties() != null) {
            entity.setDifficulties(trimToNull(request.difficulties()));
        }
        if (request.lessons() != null) {
            entity.setLessons(trimToNull(request.lessons()));
        }

        if (request.nextWeekPriorities() != null) {
            List<String> cleaned = request.nextWeekPriorities().stream()
                    .map(this::trimToNull)
                    .filter(s -> s != null)
                    .limit(3)
                    .toList();
            entity.setPriority1(cleaned.size() > 0 ? cleaned.get(0) : null);
            entity.setPriority2(cleaned.size() > 1 ? cleaned.get(1) : null);
            entity.setPriority3(cleaned.size() > 2 ? cleaned.get(2) : null);

            syncPrioritiesIntoPlanner(userId, weekStart.plusDays(7), cleaned);
        }

        if (Boolean.TRUE.equals(request.markCompleted()) && entity.getCompletedAt() == null) {
            entity.setCompletedAt(now);
        }
        entity.setUpdatedAt(now);

        WeeklyReviewEntity saved = reviewRepository.save(entity);
        return assembleReview(userId, weekStart, saved);
    }

    @Override
    public List<WeeklyReviewHistoryItem> listHistory(UUID userId) {
        return reviewRepository.findByUserIdOrderByWeekStartDateDesc(userId).stream()
                .map(r -> new WeeklyReviewHistoryItem(
                        r.getId(),
                        r.getWeekStartDate(),
                        r.getWeekStartDate().plusDays(6),
                        r.getCompletedAt(),
                        extractPriorities(r)
                ))
                .toList();
    }

    private void syncPrioritiesIntoPlanner(UUID userId, LocalDate nextWeekStart, List<String> priorities) {
        List<TaskResponse> existing = taskService.getPrioritiesForDate(userId, nextWeekStart);
        Map<String, List<TaskResponse>> existingByTitle = new HashMap<>();
        for (TaskResponse task : existing) {
            String key = task.title().trim().toLowerCase(Locale.ROOT);
            existingByTitle.computeIfAbsent(key, k -> new ArrayList<>()).add(task);
        }

        List<TaskResponse> matchedForSlot = new ArrayList<>(priorities.size());
        Set<UUID> matchedIds = new HashSet<>();
        for (String title : priorities) {
            String key = title.toLowerCase(Locale.ROOT);
            List<TaskResponse> candidates = existingByTitle.getOrDefault(key, List.of());
            TaskResponse match = candidates.stream()
                    .filter(t -> !matchedIds.contains(t.id()))
                    .findFirst()
                    .orElse(null);
            matchedForSlot.add(match);
            if (match != null) {
                matchedIds.add(match.id());
            }
        }

        int occupiedSlots = existing.size();
        for (TaskResponse task : existing) {
            if (!matchedIds.contains(task.id()) && task.status() != TaskStatus.DONE) {
                taskService.updateTask(
                        userId,
                        task.id(),
                        new UpdateTaskRequest(null, null, null, null, null, null, true)
                );
                occupiedSlots--;
            }
        }

        for (int i = 0; i < priorities.size(); i++) {
            String title = priorities.get(i);
            int rank = i + 1;
            TaskResponse matched = matchedForSlot.get(i);
            if (matched != null) {
                if (matched.status() == TaskStatus.DONE) {
                    continue;
                }
                if (!Integer.valueOf(rank).equals(matched.priorityRank())) {
                    taskService.updateTask(
                            userId,
                            matched.id(),
                            new UpdateTaskRequest(null, null, null, null, nextWeekStart, rank, false)
                    );
                }
            } else {
                LocalDate priorityDate = occupiedSlots < 3 ? nextWeekStart : null;
                Integer priorityRank = occupiedSlots < 3 ? rank : null;
                taskService.createTask(
                        userId,
                        new CreateTaskRequest(title, null, null, priorityDate, priorityRank)
                );
                if (priorityDate != null) {
                    occupiedSlots++;
                }
            }
        }
    }

    private WeeklyReviewResponse assembleReview(UUID userId, LocalDate weekStart, WeeklyReviewEntity saved) {
        LocalDate weekEnd = weekStart.plusDays(6);
        LocalDate nextWeekStart = weekStart.plusDays(7);

        List<FocusDayStatResponse> focusDaily = focusService.getDailyStats(userId, weekStart, weekEnd);
        int focusPlanned = focusDaily.stream().mapToInt(FocusDayStatResponse::plannedSeconds).sum();
        int focusActual = focusDaily.stream().mapToInt(FocusDayStatResponse::actualSeconds).sum();
        int focusCompleted = focusDaily.stream().mapToInt(FocusDayStatResponse::completedSessions).sum();

        MeditationOverviewResponse meditation = meditationService.getOverview(userId, weekStart);
        FitnessOverviewResponse fitness = fitnessService.getOverview(userId, weekStart);
        FinanceRangeTotals finance = financeService.getRangeTotals(userId, weekStart, weekEnd);
        List<TaskResponse> nextWeekTasks = taskService.getPrioritiesForDate(userId, nextWeekStart);

        List<String> priorities = saved != null
                ? extractPriorities(saved)
                : nextWeekTasks.stream().map(TaskResponse::title).toList();

        int meditationPlannedSlots = (int) meditation.weekDays().stream()
                .flatMap(day -> Stream.of(day.morning(), day.evening()))
                .filter(slot -> slot.plannedTime() != null)
                .count();

        WeeklyReviewExpenseHighlight largestExpense = finance.largestExpense() != null
                ? new WeeklyReviewExpenseHighlight(finance.largestExpense().title(), finance.largestExpense().amount())
                : null;
        List<WeeklyReviewIncomeItem> incomeItems = finance.incomeItems().stream()
                .map(i -> new WeeklyReviewIncomeItem(i.title(), i.amount(), i.date()))
                .toList();

        return new WeeklyReviewResponse(
                saved != null ? saved.getId() : null,
                weekStart,
                weekEnd,
                nextWeekStart,
                focusPlanned,
                focusActual,
                focusCompleted,
                focusDaily,
                meditation.weekCompletedSessions(),
                meditationPlannedSlots,
                meditation.weekActualSeconds(),
                fitness.completedWorkoutsInWeek(),
                fitness.plannedWorkoutsInWeek(),
                finance.confirmedIncome(),
                finance.confirmedExpenses(),
                finance.confirmedSavings(),
                largestExpense,
                incomeItems,
                saved != null ? saved.getWins() : null,
                saved != null ? saved.getDifficulties() : null,
                saved != null ? saved.getLessons() : null,
                saved != null ? saved.getCompletedAt() : null,
                priorities,
                nextWeekTasks
        );
    }

    private LocalDate resolveWeekStart(UserSettingsResponse settings, LocalDate requested) {
        DayOfWeek startDow = settings.weekStartsOn() == WeekStartDay.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
        if (requested != null) {
            return requested.with(TemporalAdjusters.previousOrSame(startDow));
        }
        LocalDate today = clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
        LocalDate currentWeekStart = today.with(TemporalAdjusters.previousOrSame(startDow));
        return currentWeekStart.minusWeeks(1);
    }

    private List<String> extractPriorities(WeeklyReviewEntity entity) {
        List<String> list = new ArrayList<>(3);
        if (entity.getPriority1() != null) list.add(entity.getPriority1());
        if (entity.getPriority2() != null) list.add(entity.getPriority2());
        if (entity.getPriority3() != null) list.add(entity.getPriority3());
        return list;
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
