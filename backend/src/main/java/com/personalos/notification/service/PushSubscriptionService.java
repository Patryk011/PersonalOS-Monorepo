package com.personalos.notification.service;

import com.personalos.notification.dto.PushConfigResponse;
import com.personalos.notification.dto.RemovePushSubscriptionRequest;
import com.personalos.notification.dto.SavePushSubscriptionRequest;

import java.util.UUID;

public interface PushSubscriptionService {

    PushConfigResponse getConfig();

    void saveSubscription(UUID userId, SavePushSubscriptionRequest request);

    void removeSubscription(UUID userId, RemovePushSubscriptionRequest request);
}
