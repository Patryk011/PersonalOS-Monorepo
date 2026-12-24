package com.personalos.meditation.model;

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
@Table(name = "meditation_sessions")
@Getter
@Setter
@NoArgsConstructor
public class MeditationSessionEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "active_user_id")
    private UUID activeUserId;

    @Column(name = "client_id", updatable = false)
    private UUID clientId;

    @Column(name = "plan_item_id")
    private UUID planItemId;

    @Enumerated(EnumType.STRING)
    @Column(name = "time_of_day", nullable = false, length = 16)
    private MeditationTimeOfDay timeOfDay;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private MeditationSessionStatus status;

    @Column(name = "session_date", nullable = false)
    private LocalDate sessionDate;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "paused_at")
    private Instant pausedAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(name = "paused_seconds", nullable = false)
    private int pausedSeconds;

    @Column(name = "planned_seconds", nullable = false)
    private int plannedSeconds;

    @Column(name = "actual_seconds", nullable = false)
    private int actualSeconds;

    @Column(name = "note")
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public MeditationSessionEntity(
            UUID id,
            UUID userId,
            UUID clientId,
            MeditationTimeOfDay timeOfDay,
            MeditationSessionStatus status,
            LocalDate sessionDate,
            Instant startedAt,
            int plannedSeconds,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.clientId = clientId;
        this.timeOfDay = Objects.requireNonNull(timeOfDay, "timeOfDay must not be null");
        this.status = Objects.requireNonNull(status, "status must not be null");
        this.sessionDate = Objects.requireNonNull(sessionDate, "sessionDate must not be null");
        this.startedAt = Objects.requireNonNull(startedAt, "startedAt must not be null");
        this.plannedSeconds = plannedSeconds;
        this.createdAt = Objects.requireNonNull(now, "now must not be null");
        this.updatedAt = now;
        if (status == MeditationSessionStatus.RUNNING || status == MeditationSessionStatus.PAUSED) {
            this.activeUserId = userId;
        }
    }

    public boolean isActive() {
        return status == MeditationSessionStatus.RUNNING || status == MeditationSessionStatus.PAUSED;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof MeditationSessionEntity other)) {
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
        return "MeditationSessionEntity{id=" + id + ", timeOfDay=" + timeOfDay + ", status=" + status + "}";
    }
}
