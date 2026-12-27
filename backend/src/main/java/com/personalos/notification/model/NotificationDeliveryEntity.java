package com.personalos.notification.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "notification_deliveries")
@Getter
@NoArgsConstructor
public class NotificationDeliveryEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false, updatable = false, length = 32)
    private NotificationType notificationType;

    @Column(name = "dedupe_key", nullable = false, updatable = false, length = 120)
    private String dedupeKey;

    @Column(name = "sent_at", nullable = false, updatable = false)
    private Instant sentAt;

    public NotificationDeliveryEntity(
            UUID id,
            UUID userId,
            NotificationType notificationType,
            String dedupeKey,
            Instant sentAt
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.userId = Objects.requireNonNull(userId, "userId must not be null");
        this.notificationType = Objects.requireNonNull(notificationType, "notificationType must not be null");
        this.dedupeKey = Objects.requireNonNull(dedupeKey, "dedupeKey must not be null");
        this.sentAt = Objects.requireNonNull(sentAt, "sentAt must not be null");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof NotificationDeliveryEntity other)) return false;
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
