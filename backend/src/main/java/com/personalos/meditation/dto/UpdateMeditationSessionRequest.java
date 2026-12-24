package com.personalos.meditation.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@Schema(name = "UpdateMeditationSessionRequest", description = "Update a meditation session's note or actual duration.")
public record UpdateMeditationSessionRequest(
        @Size(max = 2000, message = "Note must be at most 2000 characters")
        @Schema(description = "Updated note (empty string clears)", nullable = true)
        String note,

        @Min(value = 60)
        @Max(value = 14400)
        @Schema(description = "Updated actual duration in seconds", nullable = true)
        Integer actualSeconds
) {}
