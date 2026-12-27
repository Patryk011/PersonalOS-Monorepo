package com.personalos.notification.repository;

import com.personalos.notification.model.NotificationDeliveryEntity;
import com.personalos.notification.model.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface NotificationDeliveryRepository extends JpaRepository<NotificationDeliveryEntity, UUID> {

    boolean existsByUserIdAndNotificationTypeAndDedupeKey(
            UUID userId,
            NotificationType notificationType,
            String dedupeKey
    );
}
