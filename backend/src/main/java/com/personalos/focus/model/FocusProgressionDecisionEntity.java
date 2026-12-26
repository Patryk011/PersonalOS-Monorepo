package com.personalos.focus.model;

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
@Table(name = "focus_progression_decisions")
@Getter
@Setter
@NoArgsConstructor
public class FocusProgressionDecisionEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "week_start_date", nullable = false)
    private LocalDate weekStartDate;

    @Column(name = "suggestion_id", nullable = false)
    private UUID suggestionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "kind", nullable = false, length = 16)
    private FocusProgressionSuggestionKind kind;

    @Enumerated(EnumType.STRING)
    @Column(name = "decision", nullable = false, length = 16)
    private FocusProgressionDecisionType decision;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public FocusProgressionDecisionEntity(
            UUID id,
            UUID userId,
            LocalDate weekStartDate,
            UUID suggestionId,
            FocusProgressionSuggestionKind kind,
            FocusProgressionDecisionType decision,
            Instant createdAt
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.weekStartDate = Objects.requireNonNull(weekStartDate);
        this.suggestionId = Objects.requireNonNull(suggestionId);
        this.kind = Objects.requireNonNull(kind);
        this.decision = Objects.requireNonNull(decision);
        this.createdAt = Objects.requireNonNull(createdAt);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FocusProgressionDecisionEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
