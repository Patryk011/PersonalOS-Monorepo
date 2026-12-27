package com.personalos.audio.service;

import com.personalos.common.config.AppProperties;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.net.URI;
import java.time.Duration;
import java.util.regex.Pattern;

@Slf4j
@Component
public class R2AudioUrlPresigner implements AudioUrlPresigner {

    private static final Pattern SAFE_ACCOUNT_ID = Pattern.compile("^[a-zA-Z0-9-]+$");
    private static final Pattern SAFE_BUCKET_NAME = Pattern.compile("^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$");

    private final S3Presigner presigner;
    private final String bucket;

    public R2AudioUrlPresigner(AppProperties appProperties) {
        AppProperties.AudioProperties audio = appProperties.audio();
        if (audio == null || audio.isCompletelyEmpty()) {
            this.presigner = null;
            this.bucket = null;
            log.atInfo().log("Audio R2 storage is not configured; audio library endpoint will return an empty list");
            return;
        }
        if (!audio.isConfigured()) {
            throw new IllegalStateException(
                    "Incomplete R2 audio configuration. Set all four environment variables "
                            + "(R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) "
                            + "or leave all of them unset. Missing: "
                            + String.join(", ", audio.missingEnvironmentVariables())
            );
        }

        String accountId = audio.r2AccountId().trim();
        String bucketName = audio.r2Bucket().trim();
        if (!SAFE_ACCOUNT_ID.matcher(accountId).matches()) {
            throw new IllegalStateException("Invalid R2_ACCOUNT_ID format");
        }
        if (!SAFE_BUCKET_NAME.matcher(bucketName).matches()) {
            throw new IllegalStateException("Invalid R2_BUCKET format");
        }

        URI endpoint = URI.create("https://" + accountId + ".r2.cloudflarestorage.com");
        this.bucket = bucketName;
        this.presigner = S3Presigner.builder()
                .region(Region.of("auto"))
                .endpointOverride(endpoint)
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(audio.r2AccessKeyId().trim(), audio.r2SecretAccessKey().trim())
                ))
                .serviceConfiguration(S3Configuration.builder()
                        .pathStyleAccessEnabled(false)
                        .chunkedEncodingEnabled(false)
                        .build())
                .build();
        log.atInfo().log("Audio R2 presigner initialized");
    }

    @Override
    public boolean isConfigured() {
        return presigner != null;
    }

    @Override
    public String presignGetUrl(String objectKey, Duration ttl) {
        if (presigner == null) {
            throw new IllegalStateException("Audio R2 presigner is not configured");
        }
        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucket)
                .key(objectKey)
                .build();
        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(ttl)
                .getObjectRequest(getObjectRequest)
                .build();
        return presigner.presignGetObject(presignRequest).url().toString();
    }

    @PreDestroy
    void close() {
        if (presigner != null) {
            presigner.close();
        }
    }
}
