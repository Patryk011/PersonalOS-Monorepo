package com.personalos.finance.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "income_sources")
@Getter
@Setter
@NoArgsConstructor
public class IncomeSourceEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "expected_amount_minor", nullable = false)
    private long expectedAmountMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "day_of_month", nullable = false)
    private short dayOfMonth;

    @Column(name = "active", nullable = false)
    private boolean active;

    @Column(name = "note", length = 255)
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public IncomeSourceEntity(
            UUID id,
            UUID userId,
            String name,
            long expectedAmountMinor,
            String currency,
            short dayOfMonth,
            String note,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.name = Objects.requireNonNull(name);
        this.expectedAmountMinor = expectedAmountMinor;
        this.currency = Objects.requireNonNull(currency);
        this.dayOfMonth = dayOfMonth;
        this.active = true;
        this.note = note;
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof IncomeSourceEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
