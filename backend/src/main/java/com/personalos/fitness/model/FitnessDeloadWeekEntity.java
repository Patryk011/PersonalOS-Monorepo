package com.personalos.fitness.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "fitness_deload_weeks")
@Getter
@Setter
@NoArgsConstructor
public class FitnessDeloadWeekEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "week_start_date", nullable = false)
    private LocalDate weekStartDate;

    @Column(name = "load_percent", nullable = false)
    private int loadPercent;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public FitnessDeloadWeekEntity(UUID id, UUID userId, LocalDate weekStartDate, int loadPercent, Instant createdAt) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.weekStartDate = Objects.requireNonNull(weekStartDate, "weekStartDate must not be null");
        this.loadPercent = loadPercent;
        this.createdAt = Objects.requireNonNull(createdAt, "createdAt must not be null");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FitnessDeloadWeekEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
