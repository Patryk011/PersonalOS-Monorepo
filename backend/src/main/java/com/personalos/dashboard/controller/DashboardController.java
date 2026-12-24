package com.personalos.dashboard.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.dashboard.dto.DashboardResponse;
import com.personalos.dashboard.service.DashboardService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Single-request Life Dashboard aggregate for a day")
@SecurityRequirement(name = "sessionCookie")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getDashboard",
            summary = "Get Life Dashboard for a date",
            description = "Returns active session, upcoming items, timeline, top priorities, and summaries for enabled modules. Defaults to today in the user's configured time zone."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Dashboard payload returned"),
            @ApiResponse(responseCode = "400", description = "Invalid date parameter",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<DashboardResponse> getDashboard(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Local date in YYYY-MM-DD format; defaults to today in the user's time zone", example = "2027-01-13")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(dashboardService.getDashboard(currentUser.userId(), date));
    }
}
