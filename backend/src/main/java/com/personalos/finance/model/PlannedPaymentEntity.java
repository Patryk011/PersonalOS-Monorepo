package com.personalos.finance.model;

import com.personalos.common.encryption.EncryptedLongConverter;
import com.personalos.common.encryption.EncryptedStringConverter;
import com.personalos.common.model.PlannedPaymentStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "planned_payments")
@Getter
@Setter
@NoArgsConstructor
public class PlannedPaymentEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "source_type", nullable = false, length = 16)
    private TransactionType sourceType;

    @Column(name = "source_id", nullable = false, updatable = false)
    private UUID sourceId;

    @Column(name = "year_month", nullable = false, length = 7)
    private String yearMonth;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "title", nullable = false, columnDefinition = "TEXT")
    private String title;

    @Column(name = "category_id")
    private UUID categoryId;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "planned_amount_minor", nullable = false, columnDefinition = "TEXT")
    private long plannedAmountMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private PlannedPaymentStatus status;

    @Column(name = "confirmed_transaction_id")
    private UUID confirmedTransactionId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public PlannedPaymentEntity(
            UUID id,
            UUID userId,
            TransactionType sourceType,
            UUID sourceId,
            String yearMonth,
            String title,
            UUID categoryId,
            long plannedAmountMinor,
            String currency,
            LocalDate dueDate,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.sourceType = Objects.requireNonNull(sourceType);
        this.sourceId = Objects.requireNonNull(sourceId);
        this.yearMonth = Objects.requireNonNull(yearMonth);
        this.title = Objects.requireNonNull(title);
        this.categoryId = categoryId;
        setPlannedAmountMinor(plannedAmountMinor);
        this.currency = Objects.requireNonNull(currency);
        this.dueDate = Objects.requireNonNull(dueDate);
        this.status = PlannedPaymentStatus.PLANNED;
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    public void setPlannedAmountMinor(long plannedAmountMinor) {
        if (plannedAmountMinor <= 0) {
            throw new IllegalArgumentException("Planned payment amount must be positive");
        }
        this.plannedAmountMinor = plannedAmountMinor;
    }

    @PrePersist
    @PreUpdate
    void validateInvariants() {
        if (plannedAmountMinor <= 0) {
            throw new IllegalArgumentException("Planned payment amount must be positive");
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof PlannedPaymentEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
