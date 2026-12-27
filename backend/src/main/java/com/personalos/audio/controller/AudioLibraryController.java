package com.personalos.audio.controller;

import com.personalos.audio.dto.AudioLibraryResponse;
import com.personalos.audio.service.AudioLibraryService;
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
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/audio-tracks")
@RequiredArgsConstructor
@Tag(name = "Audio", description = "Curated focus/meditation audio library served via 6-hour presigned Cloudflare R2 URLs")
@SecurityRequirement(name = "sessionCookie")
public class AudioLibraryController {

    private final AudioLibraryService audioLibraryService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "listAudioTracks",
            summary = "List curated audio tracks with 6-hour presigned R2 playback URLs"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Audio tracks returned with Cache-Control: no-store"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<AudioLibraryResponse> listAudioTracks(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(audioLibraryService.listTracks());
    }
}
