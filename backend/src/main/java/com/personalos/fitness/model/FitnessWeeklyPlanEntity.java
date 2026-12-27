package com.personalos.fitness.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "fitness_weekly_plans")
@Getter
@Setter
@NoArgsConstructor
public class FitnessWeeklyPlanEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "day_of_week", nullable = false)
    private short dayOfWeek;

    @Column(name = "workout_title", length = 160)
    private String workoutTitle;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 16)
    private WorkoutKind kind;

    @Column(name = "planned_time", length = 5)
    private String plannedTime;

    @Column(name = "recovery_day", nullable = false)
    private boolean recoveryDay;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "weeklyPlan", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("sortOrder ASC")
    private List<FitnessWeeklyPlanExerciseEntity> exercises = new ArrayList<>();

    public FitnessWeeklyPlanEntity(
            UUID id,
            UUID userId,
            LocalDate effectiveFrom,
            short dayOfWeek,
            String workoutTitle,
            WorkoutKind kind,
            String plannedTime,
            boolean recoveryDay,
            Instant updatedAt
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.effectiveFrom = Objects.requireNonNull(effectiveFrom, "effectiveFrom must not be null");
        this.dayOfWeek = dayOfWeek;
        this.workoutTitle = workoutTitle;
        this.kind = Objects.requireNonNull(kind, "kind must not be null");
        this.plannedTime = plannedTime;
        this.recoveryDay = recoveryDay;
        this.updatedAt = Objects.requireNonNull(updatedAt, "updatedAt must not be null");
    }

    public void addExercise(FitnessWeeklyPlanExerciseEntity exercise) {
        exercise.setWeeklyPlan(this);
        this.exercises.add(exercise);
    }

    public boolean isConfigured() {
        return recoveryDay || workoutTitle != null;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FitnessWeeklyPlanEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
