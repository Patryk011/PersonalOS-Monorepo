package com.personalos.focus.service;

import com.personalos.focus.model.FocusProgressionSuggestionKind;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.IntStream;

public final class FocusProgressionCalculator {

    public static final int DEFAULT_DELOAD_LOAD_PERCENT = 60;
    public static final int MAX_DAY_SECONDS = 57600;
    public static final double INCREASE_THRESHOLD = 0.85;
    public static final double DECREASE_THRESHOLD = 0.60;

    private FocusProgressionCalculator() {}

    public static int roundToSession(int rawSeconds, int sessionSeconds) {
        int unit = Math.max(60, sessionSeconds);
        int sessions = (int) Math.round((double) rawSeconds / unit);
        return Math.clamp((long) sessions * unit, 0, MAX_DAY_SECONDS);
    }

    public static int scaleDayForDeload(int baseSeconds, int loadPercent, int sessionSeconds) {
        if (baseSeconds <= 0) {
            return 0;
        }
        int unit = Math.max(60, sessionSeconds);
        int scaled = roundToSession((int) Math.round(baseSeconds * (loadPercent / 100.0)), unit);
        return scaled == 0 ? Math.min(baseSeconds, unit) : Math.min(baseSeconds, scaled);
    }

    public static int[] scaleWeekForDeload(int[] baseDays, int loadPercent, int sessionSeconds) {
        return Arrays.stream(baseDays)
                .map(day -> scaleDayForDeload(day, loadPercent, sessionSeconds))
                .toArray();
    }

    public static int[] proposeIncrease(int[] baseDays, Integer peakDaySeconds, int sessionSeconds) {
        int baseTotal = sum(baseDays);
        if (baseTotal <= 0) {
            return null;
        }
        int unit = Math.max(60, sessionSeconds);
        int maxCap = peakDaySeconds != null ? Math.min(MAX_DAY_SECONDS, peakDaySeconds) : MAX_DAY_SECONDS;
        int maxWithinTenPercent = Math.max(1, (int) Math.floor((baseTotal * 0.10) / unit));
        int sessionsToAdd = Math.max(1, Math.min((int) Math.round((baseTotal * 0.075) / unit), maxWithinTenPercent));

        int[] next = Arrays.copyOf(baseDays, 7);
        for (int step = 0; step < sessionsToAdd; step++) {
            Optional<Integer> targetDay = IntStream.range(0, 7)
                    .filter(i -> baseDays[i] > 0 && next[i] + unit <= maxCap)
                    .boxed()
                    .min(Comparator.comparingInt(i -> next[i]));
            if (targetDay.isEmpty()) {
                break;
            }
            next[targetDay.get()] += unit;
        }
        return sum(next) > baseTotal ? next : null;
    }

    public static int[] proposeDecrease(int[] baseDays, int sessionSeconds) {
        int baseTotal = sum(baseDays);
        if (baseTotal <= 0) {
            return null;
        }
        int unit = Math.max(60, sessionSeconds);
        int sessionsToRemove = Math.max(1, (int) Math.round((baseTotal * 0.10) / unit));

        int[] next = Arrays.copyOf(baseDays, 7);
        for (int step = 0; step < sessionsToRemove; step++) {
            Optional<Integer> targetDay = IntStream.range(0, 7)
                    .filter(i -> next[i] > 0)
                    .boxed()
                    .max(Comparator.comparingInt(i -> next[i]));
            if (targetDay.isEmpty()) {
                break;
            }
            int idx = targetDay.get();
            next[idx] = Math.max(0, next[idx] - unit);
        }
        return sum(next) < baseTotal ? next : null;
    }

    public static int[] proposeStartFromFirstTwoWeeks(
            Map<LocalDate, Integer> actualByDate,
            LocalDate currentWeekStart,
            DayOfWeek startOfWeek,
            int sessionSeconds
    ) {
        LocalDate earliestDate = actualByDate.entrySet().stream()
                .filter(e -> e.getValue() > 0 && e.getKey().isBefore(currentWeekStart))
                .map(Map.Entry::getKey)
                .min(LocalDate::compareTo)
                .orElse(null);
        if (earliestDate == null) {
            return null;
        }

        LocalDate week1Start = earliestDate.with(TemporalAdjusters.previousOrSame(startOfWeek));
        LocalDate week2Start = week1Start.plusWeeks(1);
        if (week2Start.plusWeeks(1).isAfter(currentWeekStart)) {
            return null;
        }

        int[] week1 = sumWeekByWeekday(actualByDate, week1Start);
        int[] week2 = sumWeekByWeekday(actualByDate, week2Start);
        if (sum(week1) <= 0 || sum(week2) <= 0) {
            return null;
        }

        int[] proposed = IntStream.range(0, 7)
                .map(i -> roundToSession((int) Math.round((week1[i] + week2[i]) / 2.0), sessionSeconds))
                .toArray();
        return sum(proposed) > 0 ? proposed : null;
    }

    public static LocalDate nextEveryFourthWeekDeload(
            LocalDate firstTargetEffectiveFrom,
            LocalDate currentWeekStart,
            DayOfWeek startOfWeek
    ) {
        LocalDate firstDeload = firstTargetEffectiveFrom.with(TemporalAdjusters.previousOrSame(startOfWeek)).plusWeeks(3);
        if (!firstDeload.isBefore(currentWeekStart)) {
            return firstDeload;
        }
        long weeksBehind = ChronoUnit.WEEKS.between(firstDeload, currentWeekStart);
        long cycles = (weeksBehind + 3) / 4;
        return firstDeload.plusWeeks(cycles * 4);
    }

    public static UUID suggestionId(UUID userId, LocalDate weekStart, FocusProgressionSuggestionKind kind) {
        return UUID.nameUUIDFromBytes((userId + ":" + weekStart + ":" + kind.name()).getBytes(StandardCharsets.UTF_8));
    }

    public static int sum(int[] values) {
        return Arrays.stream(values).sum();
    }

    private static int[] sumWeekByWeekday(Map<LocalDate, Integer> actualByDate, LocalDate weekStart) {
        int[] totals = new int[7];
        LocalDate weekEndExclusive = weekStart.plusWeeks(1);
        actualByDate.forEach((date, seconds) -> {
            if (seconds > 0 && !date.isBefore(weekStart) && date.isBefore(weekEndExclusive)) {
                totals[date.getDayOfWeek().getValue() - 1] += seconds;
            }
        });
        return totals;
    }
}
