package com.personalos.focus;

import com.personalos.focus.service.FocusProgressionCalculator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Focus progression calculator rules")
class FocusProgressionUnitTest {

    @Test
    @DisplayName("Should propose 5-10% increase in whole sessions respecting peakDaySeconds")
    void shouldProposeIncreaseInWholeSessionsAndRespectPeakDay() {
        // 5 weekdays * 15000s (5 sessions of 50 min = 3000s each) = 75000s/week
        int[] base = {15000, 15000, 15000, 15000, 15000, 0, 0};
        int[] increased = FocusProgressionCalculator.proposeIncrease(base, 36000, 3000);
        assertThat(increased).isNotNull();

        int delta = FocusProgressionCalculator.sum(increased) - 75000;
        assertThat(delta % 3000).isEqualTo(0);
        assertThat(delta).isBetween(3750, 7500); // 5%..10% of 75000 -> 6000s (+2 sessions)
        assertThat(increased[5]).isEqualTo(0);
        assertThat(increased[6]).isEqualTo(0);

        // If peakDaySeconds already equals current day values -> returns null
        assertThat(FocusProgressionCalculator.proposeIncrease(base, 15000, 3000)).isNull();
    }

    @Test
    @DisplayName("Should propose ~10% decrease in whole sessions")
    void shouldProposeDecreaseInWholeSessions() {
        int[] base = {18000, 18000, 18000, 18000, 18000, 0, 0}; // 90000s
        int[] decreased = FocusProgressionCalculator.proposeDecrease(base, 3000);
        assertThat(decreased).isNotNull();

        int delta = 90000 - FocusProgressionCalculator.sum(decreased);
        assertThat(delta % 3000).isEqualTo(0);
        assertThat(delta).isEqualTo(9000); // 10% = 3 sessions of 3000s
    }

    @Test
    @DisplayName("Should compute START suggestion as average of first two weeks rounded to whole sessions")
    void shouldComputeStartSuggestionFromFirstTwoWeeks() {
        LocalDate currentWeekStart = LocalDate.of(2026, 12, 21);
        Map<LocalDate, Integer> actualByDate = Map.of(
                LocalDate.of(2026, 12, 7), 6000,   // Mon W1
                LocalDate.of(2026, 12, 9), 3000,   // Wed W1
                LocalDate.of(2026, 12, 14), 12000, // Mon W2 -> avg 9000 (3 sessions)
                LocalDate.of(2026, 12, 16), 3000   // Wed W2 -> avg 3000 (1 session)
        );
        int[] start = FocusProgressionCalculator.proposeStartFromFirstTwoWeeks(
                actualByDate, currentWeekStart, DayOfWeek.MONDAY, 3000
        );
        assertThat(start).containsExactly(9000, 0, 3000, 0, 0, 0, 0);
    }

    @Test
    @DisplayName("Should scale deload week to ~60% in whole sessions and compute every 4th week anchor")
    void shouldScaleDeloadAndComputeEveryFourthWeek() {
        int[] base = {15000, 15000, 15000, 15000, 15000, 0, 0}; // 5 * 15000 = 75000
        int[] deload = FocusProgressionCalculator.scaleWeekForDeload(base, 60, 3000);
        assertThat(deload).containsExactly(9000, 9000, 9000, 9000, 9000, 0, 0); // 60% = 9000s (3 sessions/day)

        LocalDate anchor = LocalDate.of(2026, 12, 1); // Tue -> Mon 2026-11-30; 4th week = 2026-12-21
        assertThat(FocusProgressionCalculator.nextEveryFourthWeekDeload(
                anchor, LocalDate.of(2026, 12, 14), DayOfWeek.MONDAY
        )).isEqualTo(LocalDate.of(2026, 12, 21));
    }
}
