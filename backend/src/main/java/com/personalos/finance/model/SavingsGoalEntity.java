package com.personalos.finance.model;

import com.personalos.common.encryption.EncryptedLongConverter;
import com.personalos.common.encryption.EncryptedStringConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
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
@Table(name = "savings_goals")
@Getter
@Setter
@NoArgsConstructor
public class SavingsGoalEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "name", nullable = false, columnDefinition = "TEXT")
    private String name;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "target_amount_minor", nullable = false, columnDefinition = "TEXT")
    private long targetAmountMinor;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "monthly_plan_minor", nullable = false, columnDefinition = "TEXT")
    private long monthlyPlanMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public SavingsGoalEntity(
            UUID id,
            UUID userId,
            String name,
            long targetAmountMinor,
            long monthlyPlanMinor,
            String currency,
            LocalDate targetDate,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.name = Objects.requireNonNull(name);
        setTargetAmountMinor(targetAmountMinor);
        setMonthlyPlanMinor(monthlyPlanMinor);
        this.currency = Objects.requireNonNull(currency);
        this.targetDate = targetDate;
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    public void setTargetAmountMinor(long targetAmountMinor) {
        if (targetAmountMinor <= 0) {
            throw new IllegalArgumentException("Savings goal target amount must be positive");
        }
        this.targetAmountMinor = targetAmountMinor;
    }

    public void setMonthlyPlanMinor(long monthlyPlanMinor) {
        if (monthlyPlanMinor < 0) {
            throw new IllegalArgumentException("Savings goal monthly plan must not be negative");
        }
        this.monthlyPlanMinor = monthlyPlanMinor;
    }

    @PrePersist
    @PreUpdate
    void validateInvariants() {
        if (targetAmountMinor <= 0) {
            throw new IllegalArgumentException("Savings goal target amount must be positive");
        }
        if (monthlyPlanMinor < 0) {
            throw new IllegalArgumentException("Savings goal monthly plan must not be negative");
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SavingsGoalEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
