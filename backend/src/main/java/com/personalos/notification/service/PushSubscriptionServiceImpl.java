package com.personalos.notification.service;

import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.notification.dto.PushConfigResponse;
import com.personalos.notification.dto.RemovePushSubscriptionRequest;
import com.personalos.notification.dto.SavePushSubscriptionRequest;
import com.personalos.notification.model.PushSubscriptionEntity;
import com.personalos.notification.repository.PushSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PushSubscriptionServiceImpl implements PushSubscriptionService {

    private final PushSubscriptionRepository subscriptionRepository;
    private final VapidKeyHolder vapidKeyHolder;
    private final Clock clock;

    @Override
    public PushConfigResponse getConfig() {
        return new PushConfigResponse(vapidKeyHolder.publicKeyBase64Url());
    }

    @Override
    @Transactional
    public void saveSubscription(UUID userId, SavePushSubscriptionRequest request) {
        String normalizedEndpoint = PushEndpointValidator.validateAndParse(request.endpoint()).toString();
        String p256dh = request.p256dh().trim();
        String auth = request.auth().trim();

        validateSubscriptionKeys(p256dh, auth);

        Instant now = clock.instant();
        PushSubscriptionEntity entity = subscriptionRepository.findByEndpoint(normalizedEndpoint)
                .orElseGet(() -> new PushSubscriptionEntity(
                        UUID.randomUUID(),
                        userId,
                        normalizedEndpoint,
                        p256dh,
                        auth,
                        now
                ));
        entity.setUserId(userId);
        entity.setP256dh(p256dh);
        entity.setAuth(auth);
        entity.setUpdatedAt(now);
        subscriptionRepository.save(entity);
    }

    @Override
    @Transactional
    public void removeSubscription(UUID userId, RemovePushSubscriptionRequest request) {
        String endpoint = request.endpoint().trim();
        subscriptionRepository.deleteByUserIdAndEndpoint(userId, endpoint);
    }

    private void validateSubscriptionKeys(String p256dh, String auth) {
        try {
            WebPushCrypto.decodeUncompressedPublicKey(p256dh);
        } catch (IllegalArgumentException ex) {
            throw new InvalidRequestException(
                    "INVALID_PUSH_KEY",
                    "Invalid p256dh public key",
                    List.of(new ValidationFieldError("p256dh", "INVALID_PUSH_KEY", "Expected base64url uncompressed P-256 public key"))
            );
        }
        try {
            WebPushCrypto.decodeAuthSecret(auth);
        } catch (IllegalArgumentException ex) {
            throw new InvalidRequestException(
                    "INVALID_PUSH_AUTH",
                    "Invalid push auth secret",
                    List.of(new ValidationFieldError("auth", "INVALID_PUSH_AUTH", "Expected 16-byte base64url auth secret"))
            );
        }
    }
}
