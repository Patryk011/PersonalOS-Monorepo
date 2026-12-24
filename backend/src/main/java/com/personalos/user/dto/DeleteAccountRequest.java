package com.personalos.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Schema(name = "DeleteAccountRequest", description = "Confirmation payload required to permanently delete the account.")
public record DeleteAccountRequest(
        @NotBlank(message = "Type DELETE to confirm")
        @Pattern(regexp = "^DELETE$", message = "Type DELETE to confirm")
        @Schema(description = "Must be literally 'DELETE' to confirm permanent deletion", example = "DELETE", requiredMode = Schema.RequiredMode.REQUIRED)
        String confirmation
) {}
