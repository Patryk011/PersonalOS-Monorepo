package com.personalos.habit.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "habit_schedules")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HabitScheduleEntity {

    @Id
    private UUID id;

    @Column(name = "habit_id", nullable = false)
    private UUID habitId;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "scheduled_days_mask", nullable = false)
    private short scheduledDaysMask;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public HabitScheduleEntity(
            UUID id,
            UUID habitId,
            LocalDate effectiveFrom,
            short scheduledDaysMask,
            Instant createdAt
    ) {
        this.id = id;
        this.habitId = habitId;
        this.effectiveFrom = effectiveFrom;
        this.scheduledDaysMask = scheduledDaysMask;
        this.createdAt = createdAt;
    }

    public boolean includesDayOfWeek(int isoDayOfWeek) {
        if (isoDayOfWeek < 1 || isoDayOfWeek > 7) {
            return false;
        }
        return (scheduledDaysMask & (1 << (isoDayOfWeek - 1))) != 0;
    }

    public List<Integer> toScheduledDaysList() {
        return fromMask(scheduledDaysMask);
    }

    public static short toMask(Collection<Integer> days) {
        int mask = 0;
        for (int day : days) {
            if (day < 1 || day > 7) {
                throw new IllegalArgumentException("Day of week must be between 1 and 7");
            }
            mask |= (1 << (day - 1));
        }
        if (mask == 0) {
            throw new IllegalArgumentException("At least one scheduled day is required");
        }
        return (short) mask;
    }

    public static List<Integer> fromMask(short mask) {
        List<Integer> days = new ArrayList<>(7);
        for (int day = 1; day <= 7; day++) {
            if ((mask & (1 << (day - 1))) != 0) {
                days.add(day);
            }
        }
        return List.copyOf(days);
    }
}
