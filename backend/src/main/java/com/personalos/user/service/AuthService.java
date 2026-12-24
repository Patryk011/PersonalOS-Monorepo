package com.personalos.user.service;

import com.personalos.user.dto.ConfirmPasswordResetRequest;
import com.personalos.user.dto.LoginRequest;
import com.personalos.user.dto.PasswordResetRequest;
import com.personalos.user.dto.RegisterRequest;
import com.personalos.user.dto.UserProfileResponse;

public interface AuthService {

    UserProfileResponse register(RegisterRequest request);

    UserProfileResponse authenticate(LoginRequest request, String clientIp);

    void requestPasswordReset(PasswordResetRequest request);

    void confirmPasswordReset(ConfirmPasswordResetRequest request);
}
