package com.personalos.habit.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "habit_day_entries")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class HabitDayEntryEntity {

    @Id
    private UUID id;

    @Column(name = "habit_id", nullable = false)
    private UUID habitId;

    @Column(name = "entry_date", nullable = false)
    private LocalDate entryDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private HabitDayEntryStatus status;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public HabitDayEntryEntity(
            UUID id,
            UUID habitId,
            LocalDate entryDate,
            HabitDayEntryStatus status,
            Instant updatedAt
    ) {
        this.id = id;
        this.habitId = habitId;
        this.entryDate = entryDate;
        this.status = status;
        this.updatedAt = updatedAt;
    }
}
