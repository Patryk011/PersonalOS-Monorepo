package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Schema(name = "Money", description = "Monetary amount in minor units (e.g. grosze for PLN) paired with ISO-4217 currency code.")
public record Money(
        @Schema(description = "Amount in minor currency units (integer, e.g. 21000 for 210.00 PLN)", example = "21000", requiredMode = Schema.RequiredMode.REQUIRED)
        long amountMinor,

        @NotBlank
        @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter ISO-4217 code")
        @Schema(description = "ISO-4217 currency code", example = "PLN", requiredMode = Schema.RequiredMode.REQUIRED)
        String currency
) {

    public static Money pln(long amountMinor) {
        return new Money(amountMinor, "PLN");
    }
}
