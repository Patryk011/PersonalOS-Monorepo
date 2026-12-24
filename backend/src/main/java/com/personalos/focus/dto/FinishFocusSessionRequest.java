package com.personalos.focus.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

@Schema(name = "FinishFocusSessionRequest", description = "Finish an active focus session, optionally supplying a note or explicit actual seconds.")
public record FinishFocusSessionRequest(
        @Size(max = 1000, message = "Note must be at most 1000 characters")
        @Schema(description = "Optional session note", nullable = true)
        String note,

        @Min(value = 0, message = "Actual seconds cannot be negative")
        @Max(value = 86400, message = "Actual seconds must be at most 24 hours")
        @Schema(description = "Optional override for actual elapsed seconds", nullable = true)
        Integer actualSeconds
) {}
