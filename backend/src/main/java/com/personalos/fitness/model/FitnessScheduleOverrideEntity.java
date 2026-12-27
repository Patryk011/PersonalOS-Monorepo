package com.personalos.fitness.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "fitness_schedule_overrides")
@Getter
@Setter
@NoArgsConstructor
public class FitnessScheduleOverrideEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "override_date", nullable = false)
    private LocalDate overrideDate;

    @Column(name = "workout_title", length = 160)
    private String workoutTitle;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 16)
    private WorkoutKind kind;

    @Column(name = "planned_time", length = 5)
    private String plannedTime;

    @Column(name = "recovery_day", nullable = false)
    private boolean recoveryDay;

    @Column(name = "source_day_of_week")
    private Short sourceDayOfWeek;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public FitnessScheduleOverrideEntity(
            UUID id,
            UUID userId,
            LocalDate overrideDate,
            String workoutTitle,
            WorkoutKind kind,
            String plannedTime,
            boolean recoveryDay,
            Short sourceDayOfWeek,
            Instant updatedAt
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.overrideDate = Objects.requireNonNull(overrideDate, "overrideDate must not be null");
        this.workoutTitle = workoutTitle;
        this.kind = Objects.requireNonNull(kind, "kind must not be null");
        this.plannedTime = plannedTime;
        this.recoveryDay = recoveryDay;
        this.sourceDayOfWeek = sourceDayOfWeek;
        this.updatedAt = Objects.requireNonNull(updatedAt, "updatedAt must not be null");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FitnessScheduleOverrideEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
