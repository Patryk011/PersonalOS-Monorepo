package com.personalos.mobile.controller;

import com.personalos.common.config.AppProperties;
import com.personalos.mobile.dto.MobileVersionResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/mobile")
@RequiredArgsConstructor
@Tag(name = "Mobile", description = "Public metadata endpoints for the mobile application")
public class MobileController {

    private final AppProperties appProperties;

    @GetMapping(value = "/version", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getMobileVersion",
            summary = "Get minimum supported mobile app version",
            security = {}
    )
    @ApiResponse(responseCode = "200", description = "Minimum supported mobile app version returned")
    public ResponseEntity<MobileVersionResponse> getMobileVersion() {
        return ResponseEntity.ok(new MobileVersionResponse(appProperties.mobile().minimumVersion()));
    }
}
