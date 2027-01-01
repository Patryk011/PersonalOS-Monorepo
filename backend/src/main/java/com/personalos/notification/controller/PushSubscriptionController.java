package com.personalos.notification.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.notification.dto.PushConfigResponse;
import com.personalos.notification.dto.RemovePushSubscriptionRequest;
import com.personalos.notification.dto.SavePushSubscriptionRequest;
import com.personalos.notification.service.PushSubscriptionService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/push-subscriptions")
@RequiredArgsConstructor
@Tag(name = "Push", description = "Browser Web Push subscriptions for daily reminders")
@SecurityRequirement(name = "sessionCookie")
public class PushSubscriptionController {

    private final PushSubscriptionService pushSubscriptionService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getPushConfig",
            summary = "Get the public key that browsers need to subscribe"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Push configuration"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<PushConfigResponse> getPushConfig() {
        return ResponseEntity.ok(pushSubscriptionService.getConfig());
    }

    @PutMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "savePushSubscription",
            summary = "Save the push subscription of this browser",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Subscription saved"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> savePushSubscription(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody SavePushSubscriptionRequest request
    ) {
        pushSubscriptionService.saveSubscription(currentUser.userId(), request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/remove", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "removePushSubscription",
            summary = "Remove the push subscription of this browser",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Subscription removed, or already gone"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> removePushSubscription(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody RemovePushSubscriptionRequest request
    ) {
        pushSubscriptionService.removeSubscription(currentUser.userId(), request);
        return ResponseEntity.noContent().build();
    }
}
