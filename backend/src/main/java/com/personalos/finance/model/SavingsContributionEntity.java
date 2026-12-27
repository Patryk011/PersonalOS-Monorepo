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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "savings_contributions")
@Getter
@Setter
@NoArgsConstructor
public class SavingsContributionEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "goal_id", nullable = false, updatable = false)
    private UUID goalId;

    @Column(name = "client_id", updatable = false)
    private UUID clientId;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "amount_minor", nullable = false, columnDefinition = "TEXT")
    private long amountMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "contribution_date", nullable = false)
    private LocalDate contributionDate;

    @Column(name = "confirmed", nullable = false)
    private boolean confirmed;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public SavingsContributionEntity(
            UUID id,
            UUID userId,
            UUID goalId,
            UUID clientId,
            long amountMinor,
            String currency,
            LocalDate contributionDate,
            boolean confirmed,
            String note,
            Instant createdAt
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.goalId = Objects.requireNonNull(goalId);
        this.clientId = clientId;
        setAmountMinor(amountMinor);
        this.currency = Objects.requireNonNull(currency);
        this.contributionDate = Objects.requireNonNull(contributionDate);
        this.confirmed = confirmed;
        this.note = note;
        this.createdAt = Objects.requireNonNull(createdAt);
    }

    public void setAmountMinor(long amountMinor) {
        if (amountMinor <= 0) {
            throw new IllegalArgumentException("Savings contribution amount must be positive");
        }
        this.amountMinor = amountMinor;
    }

    @PrePersist
    @PreUpdate
    void validateInvariants() {
        if (amountMinor <= 0) {
            throw new IllegalArgumentException("Savings contribution amount must be positive");
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof SavingsContributionEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
