package com.personalos.common.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.List;

@ConfigurationProperties(prefix = "app")
@Validated
public record AppProperties(
        @Valid CorsProperties cors,
        @Valid SecurityProperties security,
        @Valid MailProperties mail
) {

    public record CorsProperties(
            @NotEmpty List<@NotBlank String> allowedOrigins
    ) {}

    public record SecurityProperties(
            boolean cookieSecure,
            @Min(1) int loginRateLimitMaxAttempts,
            @Min(1) int loginRateLimitWindowMinutes,
            @Min(1) int passwordResetTokenTtlMinutes
    ) {}

    public record MailProperties(
            @NotBlank String from,
            @NotBlank String frontendBaseUrl
    ) {}
}
