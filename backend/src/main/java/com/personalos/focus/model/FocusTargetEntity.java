package com.personalos.focus.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "focus_targets")
@Getter
@Setter
@NoArgsConstructor
public class FocusTargetEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "monday_seconds", nullable = false)
    private int mondaySeconds;

    @Column(name = "tuesday_seconds", nullable = false)
    private int tuesdaySeconds;

    @Column(name = "wednesday_seconds", nullable = false)
    private int wednesdaySeconds;

    @Column(name = "thursday_seconds", nullable = false)
    private int thursdaySeconds;

    @Column(name = "friday_seconds", nullable = false)
    private int fridaySeconds;

    @Column(name = "saturday_seconds", nullable = false)
    private int saturdaySeconds;

    @Column(name = "sunday_seconds", nullable = false)
    private int sundaySeconds;

    @Column(name = "peak_day_seconds")
    private Integer peakDaySeconds;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public FocusTargetEntity(UUID id, UUID userId, LocalDate effectiveFrom, Instant now) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.effectiveFrom = Objects.requireNonNull(effectiveFrom, "effectiveFrom must not be null");
        this.createdAt = Objects.requireNonNull(now, "now must not be null");
        this.updatedAt = now;
    }

    public int secondsFor(DayOfWeek dayOfWeek) {
        return switch (dayOfWeek) {
            case MONDAY -> mondaySeconds;
            case TUESDAY -> tuesdaySeconds;
            case WEDNESDAY -> wednesdaySeconds;
            case THURSDAY -> thursdaySeconds;
            case FRIDAY -> fridaySeconds;
            case SATURDAY -> saturdaySeconds;
            case SUNDAY -> sundaySeconds;
        };
    }

    public int weeklyTotalSeconds() {
        return mondaySeconds + tuesdaySeconds + wednesdaySeconds + thursdaySeconds
                + fridaySeconds + saturdaySeconds + sundaySeconds;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof FocusTargetEntity other)) {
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
        return "FocusTargetEntity{id=" + id + ", effectiveFrom=" + effectiveFrom + "}";
    }
}
