package com.personalos.user.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.security.AuthenticatedUser;
import com.personalos.security.SessionManager;
import com.personalos.user.dto.ConfirmPasswordResetRequest;
import com.personalos.user.dto.LoginRequest;
import com.personalos.user.dto.PasswordResetRequest;
import com.personalos.user.dto.RegisterRequest;
import com.personalos.user.dto.UserProfileResponse;
import com.personalos.user.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Auth", description = "Session-based authentication, CSRF bootstrapping, and password reset")
public class AuthController {

    private final AuthService authService;
    private final SessionManager sessionManager;

    @GetMapping("/csrf")
    @Operation(
            operationId = "getCsrfToken",
            summary = "Issue CSRF cookie",
            description = "Sets the XSRF-TOKEN cookie for subsequent state-changing requests."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "CSRF cookie issued")
    })
    public ResponseEntity<Void> csrf(@Parameter(hidden = true) CsrfToken csrfToken) {
        csrfToken.getToken();
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "register",
            summary = "Create account and sign in",
            description = "Registers a new user account, initializes default settings, and establishes an HttpOnly session.",
            security = @SecurityRequirement(name = "csrfToken")
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Account created and signed in"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token or registration closed",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "409", description = "Email already registered",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<UserProfileResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        UserProfileResponse profile = authService.register(request);
        sessionManager.establishSession(
                new AuthenticatedUser(profile.id(), profile.email()),
                httpRequest,
                httpResponse
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(profile);
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "login",
            summary = "Sign in",
            description = "Authenticates credentials and establishes an HttpOnly session cookie.",
            security = @SecurityRequirement(name = "csrfToken")
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Signed in"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Invalid credentials",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "429", description = "Too many failed attempts",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<UserProfileResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        String clientIp = resolveClientIp(httpRequest);
        UserProfileResponse profile = authService.authenticate(request, clientIp);
        sessionManager.establishSession(
                new AuthenticatedUser(profile.id(), profile.email()),
                httpRequest,
                httpResponse
        );
        return ResponseEntity.ok(profile);
    }

    @PostMapping("/logout")
    @Operation(
            operationId = "logout",
            summary = "Sign out",
            description = "Invalidates the current session immediately.",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Signed out"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> logout(HttpServletRequest httpRequest) {
        sessionManager.invalidateCurrentSession(httpRequest);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/password-reset", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "requestPasswordReset",
            summary = "Request password reset link",
            description = "Sends a single-use password reset link valid for 60 minutes if the account exists. Always returns 202.",
            security = @SecurityRequirement(name = "csrfToken")
    )
    @ApiResponses({
            @ApiResponse(responseCode = "202", description = "Reset request accepted"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> requestPasswordReset(@Valid @RequestBody PasswordResetRequest request) {
        authService.requestPasswordReset(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping(value = "/password-reset/confirm", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "confirmPasswordReset",
            summary = "Confirm password reset",
            description = "Applies a new password using a valid reset token and revokes all existing sessions.",
            security = @SecurityRequirement(name = "csrfToken")
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Password updated"),
            @ApiResponse(responseCode = "400", description = "Invalid or expired reset token or weak password",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> confirmPasswordReset(@Valid @RequestBody ConfirmPasswordResetRequest request) {
        authService.confirmPasswordReset(request);
        return ResponseEntity.noContent().build();
    }

    private String resolveClientIp(HttpServletRequest request) {
        String clientIp = request.getHeader("X-Client-IP");
        if (clientIp != null && !clientIp.isBlank()) {
            return clientIp.trim();
        }
        String remoteAddr = request.getRemoteAddr();
        return remoteAddr != null && !remoteAddr.isBlank() ? remoteAddr.trim() : "unknown";
    }
}
