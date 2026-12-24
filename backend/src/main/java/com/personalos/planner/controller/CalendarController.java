package com.personalos.planner.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.common.model.PlanItemType;
import com.personalos.planner.dto.CalendarResponse;
import com.personalos.planner.service.CalendarService;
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
import java.util.Set;

@RestController
@RequestMapping("/api/v1/calendar")
@RequiredArgsConstructor
@Tag(name = "Planner")
@SecurityRequirement(name = "sessionCookie")
public class CalendarController {

    private final CalendarService calendarService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "getCalendar",
            summary = "Get week or month calendar view",
            description = "Returns every date in the inclusive [from, to] range (max 62 days) with its planned items, optionally filtered by block types."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Calendar range returned"),
            @ApiResponse(responseCode = "400", description = "Invalid or overly large date range",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<CalendarResponse> getCalendar(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Inclusive start date (YYYY-MM-DD)", example = "2027-01-11", required = true)
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "Inclusive end date (YYYY-MM-DD)", example = "2027-01-17", required = true)
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @Parameter(description = "Optional filter restricting returned blocks to specific types")
            @RequestParam(required = false) Set<PlanItemType> types
    ) {
        return ResponseEntity.ok(calendarService.getCalendar(currentUser.userId(), from, to, types));
    }
}
