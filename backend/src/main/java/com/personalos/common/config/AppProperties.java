package com.personalos.common.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.ArrayList;
import java.util.List;

@ConfigurationProperties(prefix = "app")
@Validated
public record AppProperties(
        @Valid CorsProperties cors,
        @Valid SecurityProperties security,
        @Valid MailProperties mail,
        AudioProperties audio,
        PushProperties push,
        @Valid MobileProperties mobile
) {

    public record CorsProperties(
            @NotEmpty List<@NotBlank String> allowedOrigins
    ) {}

    public record SecurityProperties(
            boolean cookieSecure,
            boolean registrationEnabled,
            @Min(1) int loginRateLimitMaxAttempts,
            @Min(1) int loginRateLimitWindowMinutes,
            @Min(1) int passwordResetTokenTtlMinutes
    ) {}

    public record MailProperties(
            @NotBlank String from,
            @NotBlank String frontendBaseUrl
    ) {}

    public record AudioProperties(
            String r2AccountId,
            String r2Bucket,
            String r2AccessKeyId,
            String r2SecretAccessKey
    ) {
        public boolean isConfigured() {
            return hasText(r2AccountId)
                    && hasText(r2Bucket)
                    && hasText(r2AccessKeyId)
                    && hasText(r2SecretAccessKey);
        }

        public boolean isCompletelyEmpty() {
            return !hasText(r2AccountId)
                    && !hasText(r2Bucket)
                    && !hasText(r2AccessKeyId)
                    && !hasText(r2SecretAccessKey);
        }

        public List<String> missingEnvironmentVariables() {
            List<String> missing = new ArrayList<>();
            if (!hasText(r2AccountId)) missing.add("R2_ACCOUNT_ID");
            if (!hasText(r2Bucket)) missing.add("R2_BUCKET");
            if (!hasText(r2AccessKeyId)) missing.add("R2_ACCESS_KEY_ID");
            if (!hasText(r2SecretAccessKey)) missing.add("R2_SECRET_ACCESS_KEY");
            return missing;
        }

        private static boolean hasText(String value) {
            return value != null && !value.isBlank();
        }

        @Override
        public String toString() {
            return "AudioProperties{configured=" + isConfigured() + "}";
        }
    }

    public record PushProperties(
            String vapidPublicKey,
            String vapidPrivateKey,
            String subject
    ) {
        public boolean isConfigured() {
            return hasText(vapidPublicKey) && hasText(vapidPrivateKey);
        }

        public boolean isCompletelyEmpty() {
            return !hasText(vapidPublicKey) && !hasText(vapidPrivateKey);
        }

        public String effectiveSubject() {
            return hasText(subject) ? subject.trim() : "mailto:no-reply@personalos.local";
        }

        private static boolean hasText(String value) {
            return value != null && !value.isBlank();
        }

        @Override
        public String toString() {
            return "PushProperties{configured=" + isConfigured() + "}";
        }
    }

    public record MobileProperties(
            @NotBlank String minimumVersion
    ) {}
}
