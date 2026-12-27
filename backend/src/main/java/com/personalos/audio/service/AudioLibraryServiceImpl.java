package com.personalos.audio.service;

import com.personalos.audio.dto.AudioLibraryResponse;
import com.personalos.audio.dto.AudioTrackResponse;
import com.personalos.audio.model.AudioTrackCatalogEntry;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AudioLibraryServiceImpl implements AudioLibraryService {

    static final Duration URL_TTL = Duration.ofHours(6);

    private final AudioTrackCatalog catalog;
    private final AudioUrlPresigner presigner;
    private final Clock clock;

    @Override
    public AudioLibraryResponse listTracks() {
        Instant expiresAt = clock.instant().plus(URL_TTL);
        if (!presigner.isConfigured()) {
            return new AudioLibraryResponse(expiresAt, List.of());
        }

        List<AudioTrackCatalogEntry> entries = catalog.getEntries();
        if (entries.isEmpty()) {
            return new AudioLibraryResponse(expiresAt, List.of());
        }

        List<AudioTrackResponse> tracks = entries.stream()
                .map(entry -> new AudioTrackResponse(
                        entry.id(),
                        entry.title(),
                        entry.artist(),
                        entry.durationSeconds(),
                        presigner.presignGetUrl(entry.objectKey(), URL_TTL),
                        entry.licenseName(),
                        entry.licenseUrl(),
                        entry.sourceUrl()
                ))
                .toList();

        return new AudioLibraryResponse(expiresAt, tracks);
    }
}
