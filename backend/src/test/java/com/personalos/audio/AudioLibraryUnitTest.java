package com.personalos.audio;

import com.personalos.audio.dto.AudioLibraryResponse;
import com.personalos.audio.service.AudioLibraryServiceImpl;
import com.personalos.audio.service.AudioTrackCatalog;
import com.personalos.audio.service.R2AudioUrlPresigner;
import com.personalos.common.config.AppProperties;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("Audio library R2 presigner and catalog validation")
class AudioLibraryUnitTest {

    private static final JsonMapper JSON_MAPPER = JsonMapper.builder().build();

    private AppProperties propsWithAudio(String accountId, String bucket, String accessKey, String secretKey) {
        return new AppProperties(
                new AppProperties.CorsProperties(List.of("http://localhost:3000")),
                new AppProperties.SecurityProperties(false, true, 10, 15, 60),
                new AppProperties.MailProperties("no-reply@example.com", "http://localhost:3000"),
                new AppProperties.AudioProperties(accountId, bucket, accessKey, secretKey),
                new AppProperties.PushProperties("", "", ""),
                new AppProperties.MobileProperties("1.0.0")
        );
    }

    @Test
    @DisplayName("Should generate 6-hour presigned HTTPS URL with bucket subdomain on r2.cloudflarestorage.com and preserve track order")
    void shouldGeneratePresignedUrlWithBucketSubdomainAndSixHourTtl() {
        String catalogJson = """
                [
                  {
                    "id": "forest-rain",
                    "objectKey": "ambient/forest-rain.mp3",
                    "title": "Forest Rain",
                    "artist": "Nature Archive",
                    "durationSeconds": 1800,
                    "licenseName": "CC BY 4.0",
                    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
                    "sourceUrl": "https://example.org/tracks/forest-rain"
                  },
                  {
                    "id": "soft-piano",
                    "objectKey": "focus/soft-piano.mp3",
                    "title": "Soft Piano",
                    "artist": "Open Studio",
                    "durationSeconds": 2400,
                    "licenseName": "CC0 1.0",
                    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
                    "sourceUrl": "https://example.org/tracks/soft-piano"
                  }
                ]
                """;
        AudioTrackCatalog catalog = new AudioTrackCatalog(
                new ByteArrayResource(catalogJson.getBytes(StandardCharsets.UTF_8)),
                JSON_MAPPER
        );

        R2AudioUrlPresigner presigner = new R2AudioUrlPresigner(propsWithAudio(
                "acct123456",
                "personal-os-audio",
                "TEST_ACCESS_KEY_ID",
                "TEST_SECRET_ACCESS_KEY_VALUE"
        ));
        Instant fixedNow = Instant.parse("2027-03-01T10:00:00Z");
        Clock fixedClock = Clock.fixed(fixedNow, ZoneOffset.UTC);

        AudioLibraryServiceImpl service = new AudioLibraryServiceImpl(catalog, presigner, fixedClock);
        AudioLibraryResponse response = service.listTracks();

        assertThat(response.expiresAt()).isEqualTo(fixedNow.plus(Duration.ofHours(6)));
        assertThat(response.tracks()).hasSize(2);
        assertThat(response.tracks().get(0).id()).isEqualTo("forest-rain");
        assertThat(response.tracks().get(1).id()).isEqualTo("soft-piano");
        assertThat(response.tracks().get(0).licenseName()).isEqualTo("CC BY 4.0");
        assertThat(response.tracks().get(0).licenseUrl()).isEqualTo("https://creativecommons.org/licenses/by/4.0/");
        assertThat(response.tracks().get(0).sourceUrl()).isEqualTo("https://example.org/tracks/forest-rain");

        URI firstUrl = URI.create(response.tracks().get(0).url());
        assertThat(firstUrl.getScheme()).isEqualTo("https");
        assertThat(firstUrl.getHost()).isEqualTo("personal-os-audio.acct123456.r2.cloudflarestorage.com");
        assertThat(firstUrl.getPath()).isEqualTo("/ambient/forest-rain.mp3");
        assertThat(firstUrl.getRawQuery())
                .contains("X-Amz-Algorithm=AWS4-HMAC-SHA256")
                .contains("X-Amz-Expires=21600")
                .contains("X-Amz-Signature=")
                .contains("%2Fauto%2Fs3%2Faws4_request");
    }

    @Test
    @DisplayName("Should allow completely empty R2 config and return empty track list")
    void shouldReturnEmptyListWhenR2IsNotConfigured() {
        String catalogJson = """
                [
                  {
                    "id": "rain",
                    "objectKey": "rain.mp3",
                    "title": "Rain",
                    "artist": "Artist",
                    "durationSeconds": 600,
                    "licenseName": "CC0",
                    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
                    "sourceUrl": "https://example.org/rain"
                  }
                ]
                """;
        AudioTrackCatalog catalog = new AudioTrackCatalog(
                new ByteArrayResource(catalogJson.getBytes(StandardCharsets.UTF_8)),
                JSON_MAPPER
        );
        R2AudioUrlPresigner presigner = new R2AudioUrlPresigner(propsWithAudio("", "", "", ""));
        assertThat(presigner.isConfigured()).isFalse();

        AudioLibraryServiceImpl service = new AudioLibraryServiceImpl(
                catalog,
                presigner,
                Clock.fixed(Instant.parse("2027-03-01T10:00:00Z"), ZoneOffset.UTC)
        );
        assertThat(service.listTracks().tracks()).isEmpty();
    }

    @Test
    @DisplayName("Should fail startup cleanly on partial R2 config without leaking secret values")
    void shouldFailOnPartialR2ConfigWithoutLeakingValues() {
        String secretValue = "SUPER_SECRET_KEY_DO_NOT_LOG_987654";
        AppProperties partial = propsWithAudio("acct123", "", "MY_ACCESS_KEY_999", secretValue);

        assertThatThrownBy(() -> new R2AudioUrlPresigner(partial))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("R2_BUCKET")
                .hasMessageNotContaining(secretValue)
                .hasMessageNotContaining("MY_ACCESS_KEY_999")
                .hasMessageNotContaining("acct123");

        assertThat(partial.audio().toString())
                .doesNotContain(secretValue)
                .doesNotContain("MY_ACCESS_KEY_999");
    }

    @Test
    @DisplayName("Should reject duplicate ids, duplicate objectKeys, missing license fields, and non-https links at startup")
    void shouldRejectInvalidCatalogs() {
        String duplicateId = """
                [
                  {
                    "id": "same-id",
                    "objectKey": "a.mp3",
                    "title": "A",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "CC0",
                    "licenseUrl": "https://example.org/lic",
                    "sourceUrl": "https://example.org/a"
                  },
                  {
                    "id": "same-id",
                    "objectKey": "b.mp3",
                    "title": "B",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "CC0",
                    "licenseUrl": "https://example.org/lic",
                    "sourceUrl": "https://example.org/b"
                  }
                ]
                """;
        assertThatThrownBy(() -> new AudioTrackCatalog(
                new ByteArrayResource(duplicateId.getBytes(StandardCharsets.UTF_8)), JSON_MAPPER))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Duplicate track id");

        String duplicateKey = """
                [
                  {
                    "id": "id-1",
                    "objectKey": "same.mp3",
                    "title": "A",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "CC0",
                    "licenseUrl": "https://example.org/lic",
                    "sourceUrl": "https://example.org/a"
                  },
                  {
                    "id": "id-2",
                    "objectKey": "same.mp3",
                    "title": "B",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "CC0",
                    "licenseUrl": "https://example.org/lic",
                    "sourceUrl": "https://example.org/b"
                  }
                ]
                """;
        assertThatThrownBy(() -> new AudioTrackCatalog(
                new ByteArrayResource(duplicateKey.getBytes(StandardCharsets.UTF_8)), JSON_MAPPER))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Duplicate objectKey");

        String httpLicense = """
                [
                  {
                    "id": "id-1",
                    "objectKey": "a.mp3",
                    "title": "A",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "CC0",
                    "licenseUrl": "http://example.org/lic",
                    "sourceUrl": "https://example.org/a"
                  }
                ]
                """;
        assertThatThrownBy(() -> new AudioTrackCatalog(
                new ByteArrayResource(httpLicense.getBytes(StandardCharsets.UTF_8)), JSON_MAPPER))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("https");

        String missingLicense = """
                [
                  {
                    "id": "id-1",
                    "objectKey": "a.mp3",
                    "title": "A",
                    "artist": "Art",
                    "durationSeconds": 100,
                    "licenseName": "",
                    "licenseUrl": "https://example.org/lic",
                    "sourceUrl": "https://example.org/a"
                  }
                ]
                """;
        assertThatThrownBy(() -> new AudioTrackCatalog(
                new ByteArrayResource(missingLicense.getBytes(StandardCharsets.UTF_8)), JSON_MAPPER))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("licenseName");
    }
}
