package com.personalos.finance.model;

import com.personalos.common.encryption.EncryptedLongConverter;
import com.personalos.common.encryption.EncryptedStringConverter;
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
@Table(name = "finance_transactions")
@Getter
@Setter
@NoArgsConstructor
public class FinanceTransactionEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "client_id", updatable = false)
    private UUID clientId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private TransactionType type;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "title", nullable = false, columnDefinition = "TEXT")
    private String title;

    @Column(name = "category_id")
    private UUID categoryId;

    @Convert(converter = EncryptedLongConverter.class)
    @Column(name = "amount_minor", nullable = false, columnDefinition = "TEXT")
    private long amountMinor;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(name = "recurring", nullable = false)
    private boolean recurring;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public FinanceTransactionEntity(
            UUID id,
            UUID userId,
            UUID clientId,
            TransactionType type,
            String title,
            UUID categoryId,
            long amountMinor,
            String currency,
            LocalDate transactionDate,
            boolean recurring,
            String note,
            Instant now
    ) {
        this.id = Objects.requireNonNull(id);
        this.userId = Objects.requireNonNull(userId);
        this.clientId = clientId;
        this.type = Objects.requireNonNull(type);
        this.title = Objects.requireNonNull(title);
        this.categoryId = categoryId;
        setAmountMinor(amountMinor);
        this.currency = Objects.requireNonNull(currency);
        this.transactionDate = Objects.requireNonNull(transactionDate);
        this.recurring = recurring;
        this.note = note;
        this.createdAt = Objects.requireNonNull(now);
        this.updatedAt = now;
    }

    public void setAmountMinor(long amountMinor) {
        if (amountMinor <= 0) {
            throw new IllegalArgumentException("Transaction amount must be positive");
        }
        this.amountMinor = amountMinor;
    }

    @PrePersist
    @PreUpdate
    void validateInvariants() {
        if (amountMinor <= 0) {
            throw new IllegalArgumentException("Transaction amount must be positive");
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FinanceTransactionEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }

    @Override
    public String toString() {
        return "FinanceTransactionEntity{id=" + id + ", type=" + type + "}";
    }
}
