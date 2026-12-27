package com.personalos.finance.model;

import com.personalos.common.encryption.EncryptedLongConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "finance_budgets")
@Getter
@Setter
@NoArgsConstructor
public class FinanceBudgetEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "category_id", nullable = false, updatable = false)
    private UUID categoryId;

    @Column(name = "effective_from_month", nullable = false, length = 7)
    private String effectiveFromMonth;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "limit_minor", nullable = false, columnDefinition = "TEXT")
    private long limitMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public FinanceBudgetEntity(
            UUID id,
            UUID userId,
            UUID categoryId,
            String effectiveFromMonth,
            long limitMinor,
            String currency,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.categoryId = Objects.requireNonNull(categoryId);
        this.effectiveFromMonth = Objects.requireNonNull(effectiveFromMonth);
        setLimitMinor(limitMinor);
        this.currency = Objects.requireNonNull(currency);
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    public void setLimitMinor(long limitMinor) {
        if (limitMinor < 0) {
            throw new IllegalArgumentException("Budget limit must not be negative");
        }
        this.limitMinor = limitMinor;
    }

    @PrePersist
    @PreUpdate
    void validateInvariants() {
        if (limitMinor < 0) {
            throw new IllegalArgumentException("Budget limit must not be negative");
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FinanceBudgetEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
