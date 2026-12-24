package com.personalos.review.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "weekly_reviews")
@Getter
@Setter
@NoArgsConstructor
public class WeeklyReviewEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "week_start_date", nullable = false)
    private LocalDate weekStartDate;

    @Column(name = "wins")
    private String wins;

    @Column(name = "difficulties")
    private String difficulties;

    @Column(name = "lessons")
    private String lessons;

    @Column(name = "priority_1", length = 200)
    private String priority1;

    @Column(name = "priority_2", length = 200)
    private String priority2;

    @Column(name = "priority_3", length = 200)
    private String priority3;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public WeeklyReviewEntity(UUID id, UUID userId, LocalDate weekStartDate, Instant now) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.weekStartDate = Objects.requireNonNull(weekStartDate);
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WeeklyReviewEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
