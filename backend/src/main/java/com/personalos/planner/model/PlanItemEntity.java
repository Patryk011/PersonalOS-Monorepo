package com.personalos.planner.model;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.common.model.PlanItemType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "plan_items")
@Getter
@Setter
@NoArgsConstructor
public class PlanItemEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "task_id")
    private UUID taskId;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private PlanItemType type;

    @Column(name = "plan_date", nullable = false)
    private LocalDate planDate;

    @Column(name = "start_time", nullable = false, length = 5)
    private String startTime;

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private PlanItemStatus status;

    @Column(name = "actual_seconds")
    private Integer actualSeconds;

    @Column(name = "detail", length = 255)
    private String detail;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public PlanItemEntity(
            UUID id,
            UUID userId,
            String title,
            PlanItemType type,
            LocalDate planDate,
            String startTime,
            int durationSeconds,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.title = Objects.requireNonNull(title, "title must not be null");
        this.type = Objects.requireNonNull(type, "type must not be null");
        this.planDate = Objects.requireNonNull(planDate, "planDate must not be null");
        this.startTime = Objects.requireNonNull(startTime, "startTime must not be null");
        this.durationSeconds = durationSeconds;
        this.status = PlanItemStatus.PLANNED;
        this.createdAt = Objects.requireNonNull(now, "now must not be null");
        this.updatedAt = now;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof PlanItemEntity other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }

    @Override
    public String toString() {
        return "PlanItemEntity{id=" + id + ", userId=" + userId + ", planDate=" + planDate + "}";
    }
}
