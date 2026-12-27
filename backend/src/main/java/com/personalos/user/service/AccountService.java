package com.personalos.user.service;

import com.personalos.user.dto.ChangePasswordRequest;
import com.personalos.user.dto.NotificationRecipient;
import com.personalos.user.dto.UpdateProfileRequest;
import com.personalos.user.dto.UpdateSettingsRequest;
import com.personalos.user.dto.UserProfileResponse;
import com.personalos.user.dto.UserSettingsResponse;

import java.util.List;
import java.util.UUID;

public interface AccountService {

    UserProfileResponse getProfile(UUID userId);

    UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request);

    UserSettingsResponse getSettings(UUID userId);

    UserSettingsResponse updateSettings(UUID userId, UpdateSettingsRequest request);

    void changePassword(UUID userId, ChangePasswordRequest request);

    void deleteAccount(UUID userId);

    List<NotificationRecipient> listNotificationRecipients();
}
