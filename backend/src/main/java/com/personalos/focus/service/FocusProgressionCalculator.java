package com.personalos.focus.service;

import com.personalos.focus.model.FocusProgressionSuggestionKind;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;

public final class FocusProgressionCalculator {

    public static final int DEFAULT_DELOAD_LOAD_PERCENT = 60;
    public static final int MAX_DAY_SECONDS = 57600;
    public static final double INCREASE_THRESHOLD = 0.85;
    public static final double DECREASE_THRESHOLD = 0.60;

    private FocusProgressionCalculator() {}

    public static int roundToSession(int rawSeconds, int sessionSeconds) {
        int unit = Math.max(60, sessionSeconds);
        int sessions = (int) Math.round((double) rawSeconds / unit);
        return Math.max(0, Math.min(MAX_DAY_SECONDS, sessions * unit));
    }

    public static int scaleDayForDeload(int baseSeconds, int loadPercent, int sessionSeconds) {
        if (baseSeconds <= 0) {
            return 0;
        }
        int unit = Math.max(60, sessionSeconds);
        int raw = (int) Math.round(baseSeconds * (loadPercent / 100.0));
        int scaled = roundToSession(raw, unit);
        if (scaled == 0) {
            return Math.min(baseSeconds, unit);
        }
        return Math.min(baseSeconds, scaled);
    }

    public static int[] scaleWeekForDeload(int[] baseDays, int loadPercent, int sessionSeconds) {
        int[] scaled = new int[7];
        for (int i = 0; i < 7; i++) {
            scaled[i] = scaleDayForDeload(baseDays[i], loadPercent, sessionSeconds);
        }
        return scaled;
    }

    public static int[] proposeIncrease(int[] baseDays, Integer peakDaySeconds, int sessionSeconds) {
        int baseTotal = sum(baseDays);
        if (baseTotal <= 0) {
            return null;
        }
        int unit = Math.max(60, sessionSeconds);
        int maxCap = peakDaySeconds != null ? Math.min(MAX_DAY_SECONDS, peakDaySeconds) : MAX_DAY_SECONDS;

        int sessionsToAdd = Math.max(1, (int) Math.round((baseTotal * 0.075) / unit));
        while (sessionsToAdd > 1 && sessionsToAdd * unit > baseTotal * 0.10) {
            sessionsToAdd--;
        }

        int[] next = Arrays.copyOf(baseDays, 7);
        for (int step = 0; step < sessionsToAdd; step++) {
            int bestIdx = -1;
            int lowestValue = Integer.MAX_VALUE;
            for (int i = 0; i < 7; i++) {
                if (baseDays[i] > 0 && next[i] + unit <= maxCap && next[i] < lowestValue) {
                    lowestValue = next[i];
                    bestIdx = i;
                }
            }
            if (bestIdx < 0) {
                break;
            }
            next[bestIdx] += unit;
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
            int bestIdx = -1;
            int highestValue = 0;
            for (int i = 0; i < 7; i++) {
                if (next[i] > highestValue) {
                    highestValue = next[i];
                    bestIdx = i;
                }
            }
            if (bestIdx < 0) {
                break;
            }
            next[bestIdx] = Math.max(0, next[bestIdx] - unit);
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

        int[] week1 = new int[7];
        int[] week2 = new int[7];
        for (Map.Entry<LocalDate, Integer> entry : actualByDate.entrySet()) {
            LocalDate date = entry.getKey();
            int seconds = entry.getValue();
            if (seconds <= 0) {
                continue;
            }
            int dowIdx = date.getDayOfWeek().getValue() - 1;
            if (!date.isBefore(week1Start) && date.isBefore(week2Start)) {
                week1[dowIdx] += seconds;
            } else if (!date.isBefore(week2Start) && date.isBefore(week2Start.plusWeeks(1))) {
                week2[dowIdx] += seconds;
            }
        }

        if (sum(week1) <= 0 || sum(week2) <= 0) {
            return null;
        }

        int[] proposed = new int[7];
        for (int i = 0; i < 7; i++) {
            int avgRaw = (int) Math.round((week1[i] + week2[i]) / 2.0);
            proposed[i] = roundToSession(avgRaw, sessionSeconds);
        }
        return sum(proposed) > 0 ? proposed : null;
    }

    public static LocalDate nextEveryFourthWeekDeload(
            LocalDate firstTargetEffectiveFrom,
            LocalDate currentWeekStart,
            DayOfWeek startOfWeek
    ) {
        LocalDate anchor = firstTargetEffectiveFrom.with(TemporalAdjusters.previousOrSame(startOfWeek));
        LocalDate candidate = anchor.plusWeeks(3);
        while (candidate.isBefore(currentWeekStart)) {
            candidate = candidate.plusWeeks(4);
        }
        return candidate;
    }

    public static UUID suggestionId(UUID userId, LocalDate weekStart, FocusProgressionSuggestionKind kind) {
        String seed = userId + ":" + weekStart + ":" + kind.name();
        return UUID.nameUUIDFromBytes(seed.getBytes(StandardCharsets.UTF_8));
    }

    public static int sum(int[] values) {
        int total = 0;
        for (int v : values) {
            total += v;
        }
        return total;
    }
}
