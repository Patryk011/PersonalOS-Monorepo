package com.personalos.focus;

import com.personalos.focus.service.FocusServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Arrays;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Focus hourly distribution math")
class FocusHourlyStatsUnitTest {

    @Test
    @DisplayName("Should split cross-hour session accurately and distribute pause time proportionally preserving exact sum")
    void shouldSplitAcrossHoursAndDistributePausesProportionally() {
        ZoneId warsaw = ZoneId.of("Europe/Warsaw");

        // 09:40 -> 10:30 (50 min = 3000s, no pause) => 1200s in hour 9, 1800s in hour 10
        int[] buckets = new int[24];
        Instant start1 = LocalDateTime.of(2026, 12, 10, 9, 40).atZone(warsaw).toInstant();
        Instant end1 = LocalDateTime.of(2026, 12, 10, 10, 30).atZone(warsaw).toInstant();
        FocusServiceImpl.distributeSessionAcrossHours(start1, end1, 3000, warsaw, buckets);
        assertThat(buckets[9]).isEqualTo(1200);
        assertThat(buckets[10]).isEqualTo(1800);
        assertThat(Arrays.stream(buckets).sum()).isEqualTo(3000);

        // 14:30 -> 15:30 (60 min wall, 20 min paused => 2400s actual) => 1200s in hour 14, 1200s in hour 15
        int[] pausedBuckets = new int[24];
        Instant start2 = LocalDateTime.of(2026, 12, 10, 14, 30).atZone(warsaw).toInstant();
        Instant end2 = LocalDateTime.of(2026, 12, 10, 15, 30).atZone(warsaw).toInstant();
        FocusServiceImpl.distributeSessionAcrossHours(start2, end2, 2400, warsaw, pausedBuckets);
        assertThat(pausedBuckets[14]).isEqualTo(1200);
        assertThat(pausedBuckets[15]).isEqualTo(1200);
        assertThat(Arrays.stream(pausedBuckets).sum()).isEqualTo(2400);

        // Uneven remainder (1000s over 20 min in hour 9 + 40 min in hour 10) => 333 + 667 = 1000 exact
        int[] remBuckets = new int[24];
        Instant start3 = LocalDateTime.of(2026, 12, 10, 9, 40).atZone(warsaw).toInstant();
        Instant end3 = LocalDateTime.of(2026, 12, 10, 10, 40).atZone(warsaw).toInstant();
        FocusServiceImpl.distributeSessionAcrossHours(start3, end3, 1000, warsaw, remBuckets);
        assertThat(remBuckets[9]).isEqualTo(333);
        assertThat(remBuckets[10]).isEqualTo(667);
        assertThat(Arrays.stream(remBuckets).sum()).isEqualTo(1000);

        // Cross-midnight 23:30 -> 00:20 (3000s) => 1800s in hour 23, 1200s in hour 0
        int[] midnightBuckets = new int[24];
        Instant start4 = LocalDateTime.of(2026, 12, 10, 23, 30).atZone(warsaw).toInstant();
        Instant end4 = LocalDateTime.of(2026, 12, 11, 0, 20).atZone(warsaw).toInstant();
        FocusServiceImpl.distributeSessionAcrossHours(start4, end4, 3000, warsaw, midnightBuckets);
        assertThat(midnightBuckets[23]).isEqualTo(1800);
        assertThat(midnightBuckets[0]).isEqualTo(1200);
        assertThat(Arrays.stream(midnightBuckets).sum()).isEqualTo(3000);
    }
}
