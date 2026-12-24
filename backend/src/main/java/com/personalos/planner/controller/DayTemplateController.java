package com.personalos.planner.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.planner.dto.ApplyDayTemplateRequest;
import com.personalos.planner.dto.DailyPlanResponse;
import com.personalos.planner.dto.DayTemplateResponse;
import com.personalos.planner.dto.SaveDayTemplateRequest;
import com.personalos.planner.service.DayTemplateService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/day-templates")
@RequiredArgsConstructor
@Tag(name = "Planner")
@SecurityRequirement(name = "sessionCookie")
public class DayTemplateController {

    private final DayTemplateService dayTemplateService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "listDayTemplates",
            summary = "List saved day templates",
            description = "Returns the authenticated user's reusable day templates ordered with the default template first."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Templates returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<List<DayTemplateResponse>> listDayTemplates(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(dayTemplateService.listTemplates(currentUser.userId()));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createDayTemplate",
            summary = "Create day template",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Day template created"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<DayTemplateResponse> createDayTemplate(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody SaveDayTemplateRequest request
    ) {
        DayTemplateResponse created = dayTemplateService.createTemplate(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "replaceDayTemplate",
            summary = "Replace day template",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Day template updated"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Day template not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<DayTemplateResponse> replaceDayTemplate(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody SaveDayTemplateRequest request
    ) {
        return ResponseEntity.ok(dayTemplateService.replaceTemplate(currentUser.userId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(
            operationId = "deleteDayTemplate",
            summary = "Delete day template",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Day template deleted"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Day template not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<Void> deleteDayTemplate(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        dayTemplateService.deleteTemplate(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/{id}/apply", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "applyDayTemplate",
            summary = "Apply day template to a date",
            description = "Creates timeline blocks on the target date from the saved template, optionally replacing existing blocks for that day.",
            security = {
                    @SecurityRequirement(name = "sessionCookie"),
                    @SecurityRequirement(name = "csrfToken")
            }
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Template applied and updated daily plan returned"),
            @ApiResponse(responseCode = "400", description = "Validation error",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "403", description = "Invalid CSRF token",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class))),
            @ApiResponse(responseCode = "404", description = "Day template not found",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<DailyPlanResponse> applyDayTemplate(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody ApplyDayTemplateRequest request
    ) {
        return ResponseEntity.ok(dayTemplateService.applyTemplate(currentUser.userId(), id, request));
    }
}
