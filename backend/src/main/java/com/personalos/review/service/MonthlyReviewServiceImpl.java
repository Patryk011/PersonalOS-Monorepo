package com.personalos.review.service;

import com.personalos.finance.dto.FinanceMonthTotal;
import com.personalos.finance.dto.FinanceRangeTotals;
import com.personalos.finance.service.FinanceService;
import com.personalos.fitness.dto.WeeklyPlanDayDto;
import com.personalos.fitness.dto.WorkoutResponse;
import com.personalos.fitness.model.WorkoutStatus;
import com.personalos.fitness.service.FitnessService;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.service.FocusService;
import com.personalos.meditation.dto.MeditationSessionResponse;
import com.personalos.meditation.model.MeditationSessionStatus;
import com.personalos.meditation.model.MeditationTimeOfDay;
import com.personalos.meditation.service.MeditationService;
import com.personalos.review.dto.MonthlyReviewResponse;
import com.personalos.review.dto.MonthlyReviewWeekStat;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.WeekStartDay;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MonthlyReviewServiceImpl implements MonthlyReviewService {

    private final AccountService accountService;
    private final FocusService focusService;
    private final MeditationService meditationService;
    private final FitnessService fitnessService;
    private final FinanceService financeService;
    private final Clock clock;

    @Override
    public MonthlyReviewResponse getMonthlyReview(UUID userId, YearMonth requestedMonth) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        LocalDate today = clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
        YearMonth month = requestedMonth != null ? requestedMonth : YearMonth.from(today).minusMonths(1);

        LocalDate from = month.atDay(1);
        LocalDate to = month.atEndOfMonth();

        List<FocusDayStatResponse> focusDaily = focusService.getDailyStats(userId, from, to);
        int totalFocusSeconds = focusDaily.stream().mapToInt(FocusDayStatResponse::actualSeconds).sum();
        Map<LocalDate, Integer> focusByDate = focusDaily.stream()
                .collect(Collectors.toMap(FocusDayStatResponse::date, FocusDayStatResponse::actualSeconds, Integer::sum));

        List<MeditationSessionResponse> medSessions = meditationService.listSessions(userId, from, to).stream()
                .filter(s -> s.status() == MeditationSessionStatus.COMPLETED)
                .toList();
        int morningCount = 0;
        int eveningCount = 0;
        int totalMedSeconds = 0;
        Map<LocalDate, Integer> medByDate = new HashMap<>();
        for (MeditationSessionResponse s : medSessions) {
            if (s.timeOfDay() == MeditationTimeOfDay.MORNING) {
                morningCount++;
            } else {
                eveningCount++;
            }
            totalMedSeconds += s.actualSeconds();
            medByDate.merge(s.sessionDate(), s.actualSeconds(), Integer::sum);
        }

        List<WorkoutResponse> completedWorkouts = fitnessService.listWorkouts(userId, from, to).stream()
                .filter(w -> w.status() == WorkoutStatus.COMPLETED)
                .toList();
        Map<LocalDate, Integer> workoutsByDate = new HashMap<>();
        for (WorkoutResponse w : completedWorkouts) {
            workoutsByDate.merge(w.date(), 1, Integer::sum);
        }

        Set<Integer> plannedTrainingDows = fitnessService.getWeeklyPlan(userId).stream()
                .filter(d -> !d.recoveryDay() && d.workoutTitle() != null && !d.workoutTitle().isBlank())
                .map(WeeklyPlanDayDto::dayOfWeek)
                .collect(Collectors.toSet());
        int totalWorkoutsPlanned = 0;
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            if (plannedTrainingDows.contains(d.getDayOfWeek().getValue())) {
                totalWorkoutsPlanned++;
            }
        }

        DayOfWeek startDow = settings.weekStartsOn() == WeekStartDay.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
        LocalDate firstWeekStart = from.with(TemporalAdjusters.previousOrSame(startDow));
        List<MonthlyReviewWeekStat> weeks = new ArrayList<>();
        for (LocalDate ws = firstWeekStart; !ws.isAfter(to); ws = ws.plusWeeks(1)) {
            LocalDate we = ws.plusDays(6);
            int wFocus = 0;
            int wMed = 0;
            int wWorkoutsDone = 0;
            int wWorkoutsPlanned = 0;
            for (LocalDate d = ws; !d.isAfter(we); d = d.plusDays(1)) {
                if (!d.isBefore(from) && !d.isAfter(to)) {
                    wFocus += focusByDate.getOrDefault(d, 0);
                    wMed += medByDate.getOrDefault(d, 0);
                    wWorkoutsDone += workoutsByDate.getOrDefault(d, 0);
                    if (plannedTrainingDows.contains(d.getDayOfWeek().getValue())) {
                        wWorkoutsPlanned++;
                    }
                }
            }
            weeks.add(new MonthlyReviewWeekStat(ws, wFocus, wMed, wWorkoutsDone, wWorkoutsPlanned));
        }

        FinanceRangeTotals finance = financeService.getRangeTotals(userId, from, to);
        List<FinanceMonthTotal> recentMonths = financeService.getRecentMonthTotals(userId, month, 4);

        return new MonthlyReviewResponse(
                month.toString(),
                totalFocusSeconds,
                morningCount + eveningCount,
                morningCount,
                eveningCount,
                totalMedSeconds,
                completedWorkouts.size(),
                totalWorkoutsPlanned,
                finance.confirmedIncome(),
                finance.confirmedExpenses(),
                finance.confirmedSavings(),
                weeks,
                recentMonths
        );
    }
}
