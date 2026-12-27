package com.personalos.notification.service;

import com.personalos.notification.model.NotificationDeliveryEntity;
import com.personalos.notification.model.NotificationType;
import com.personalos.notification.repository.NotificationDeliveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class NotificationDeliveryClaimer {

    private final NotificationDeliveryRepository deliveryRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean tryClaim(UUID userId, NotificationType type, String dedupeKey, Instant sentAt) {
        if (deliveryRepository.existsByUserIdAndNotificationTypeAndDedupeKey(userId, type, dedupeKey)) {
            return false;
        }
        try {
            deliveryRepository.saveAndFlush(new NotificationDeliveryEntity(
                    UUID.randomUUID(),
                    userId,
                    type,
                    dedupeKey,
                    sentAt
            ));
            return true;
        } catch (DataIntegrityViolationException ignored) {
            return false;
        }
    }
}
