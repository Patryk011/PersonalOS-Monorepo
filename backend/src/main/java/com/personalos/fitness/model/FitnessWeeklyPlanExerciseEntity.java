package com.personalos.fitness.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "fitness_weekly_plan_exercises")
@Getter
@Setter
@NoArgsConstructor
public class FitnessWeeklyPlanExerciseEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "weekly_plan_id", nullable = false)
    private FitnessWeeklyPlanEntity weeklyPlan;

    @Column(name = "exercise_id")
    private UUID exerciseId;

    @Column(name = "exercise_name", nullable = false, length = 120)
    private String exerciseName;

    @Column(name = "sets_count", nullable = false)
    private int setsCount;

    @Column(name = "reps", nullable = false)
    private int reps;

    @Column(name = "weight_kg", precision = 7, scale = 2)
    private BigDecimal weightKg;

    @Column(name = "bodyweight", nullable = false)
    private boolean bodyweight;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public FitnessWeeklyPlanExerciseEntity(
            UUID id,
            UUID exerciseId,
            String exerciseName,
            int setsCount,
            int reps,
            BigDecimal weightKg,
            boolean bodyweight,
            int sortOrder
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.exerciseId = exerciseId;
        this.exerciseName = Objects.requireNonNull(exerciseName, "exerciseName must not be null");
        this.setsCount = setsCount;
        this.reps = reps;
        this.weightKg = weightKg;
        this.bodyweight = bodyweight;
        this.sortOrder = sortOrder;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FitnessWeeklyPlanExerciseEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
