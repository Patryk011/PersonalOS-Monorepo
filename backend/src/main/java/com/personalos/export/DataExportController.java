package com.personalos.export;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
@Tag(name = "Account")
@SecurityRequirement(name = "sessionCookie")
public class DataExportController {

    private final DataExportService dataExportService;
    private final Clock clock;

    @GetMapping(value = "/export", produces = "application/zip")
    @Operation(
            operationId = "exportMyData",
            summary = "Export all account entries as a ZIP archive of CSV files",
            description = "Returns a ZIP archive containing UTF-8 CSV files for tasks, daily plan items, focus sessions, meditation sessions, workouts, workout sets, finance transactions, savings goals & contributions, and weekly reviews."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "ZIP archive containing CSV files",
                    content = @Content(mediaType = "application/zip", schema = @Schema(type = "string", format = "binary"))),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<byte[]> exportMyData(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        byte[] zipBytes = dataExportService.exportUserDataZip(currentUser.userId());
        String filename = "personal-os-export-" + LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC) + ".zip";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/zip"));
        headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());
        headers.setContentLength(zipBytes.length);
        return ResponseEntity.ok().headers(headers).body(zipBytes);
    }
}
