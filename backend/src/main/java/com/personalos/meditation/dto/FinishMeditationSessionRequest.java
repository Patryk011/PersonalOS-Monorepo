package com.personalos.meditation.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@Schema(name = "FinishMeditationSessionRequest", description = "Finish an active meditation session, optionally adding a reflection note.")
public record FinishMeditationSessionRequest(
        @Size(max = 2000, message = "Note must be at most 2000 characters")
        @Schema(description = "Optional reflection note", nullable = true)
        String note,

        @Min(value = 0)
        @Max(value = 14400)
        @Schema(description = "Optional explicit actual duration in seconds", nullable = true)
        Integer actualSeconds
) {}
