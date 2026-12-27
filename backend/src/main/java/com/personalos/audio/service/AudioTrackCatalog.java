package com.personalos.audio.service;

import com.personalos.audio.model.AudioTrackCatalogEntry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class AudioTrackCatalog {

    private static final String DEFAULT_CATALOG_PATH = "audio/tracks.json";

    private final List<AudioTrackCatalogEntry> entries;

    @Autowired
    public AudioTrackCatalog(JsonMapper jsonMapper) {
        this(new ClassPathResource(DEFAULT_CATALOG_PATH), jsonMapper);
    }

    public AudioTrackCatalog(Resource resource, JsonMapper jsonMapper) {
        if (!resource.exists()) {
            throw new IllegalStateException("Audio track catalog resource not found: " + resource.getDescription());
        }
        try (InputStream is = resource.getInputStream()) {
            this.entries = loadAndValidate(is, jsonMapper);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read audio track catalog: " + ex.getMessage(), ex);
        }
    }

    public List<AudioTrackCatalogEntry> getEntries() {
        return entries;
    }

    static List<AudioTrackCatalogEntry> loadAndValidate(InputStream inputStream, JsonMapper jsonMapper) {
        List<AudioTrackCatalogEntry> raw;
        try {
            raw = jsonMapper.readValue(inputStream, new TypeReference<>() {});
        } catch (RuntimeException ex) {
            throw new IllegalStateException("Failed to parse audio track catalog JSON: " + ex.getMessage(), ex);
        }
        if (raw == null) {
            throw new IllegalStateException("Audio track catalog JSON must be an array, not null");
        }

        Set<String> seenIds = new HashSet<>();
        Set<String> seenKeys = new HashSet<>();
        List<AudioTrackCatalogEntry> validated = new ArrayList<>(raw.size());

        for (int i = 0; i < raw.size(); i++) {
            AudioTrackCatalogEntry entry = raw.get(i);
            if (entry == null) {
                throw new IllegalStateException("Audio track catalog entry at index " + i + " must not be null");
            }
            String id = requireNonBlank(entry.id(), "id", i);
            String objectKey = validateObjectKey(entry.objectKey(), i);
            String title = requireNonBlank(entry.title(), "title", i);
            String artist = requireNonBlank(entry.artist(), "artist", i);
            if (entry.durationSeconds() == null || entry.durationSeconds() <= 0) {
                throw new IllegalStateException("Audio track catalog entry at index " + i + " must have positive durationSeconds");
            }
            String licenseName = requireNonBlank(entry.licenseName(), "licenseName", i);
            String licenseUrl = validateHttpsUrl(entry.licenseUrl(), "licenseUrl", i);
            String sourceUrl = validateHttpsUrl(entry.sourceUrl(), "sourceUrl", i);

            if (!seenIds.add(id)) {
                throw new IllegalStateException("Duplicate track id '" + id + "' in audio track catalog at index " + i);
            }
            if (!seenKeys.add(objectKey)) {
                throw new IllegalStateException("Duplicate objectKey '" + objectKey + "' in audio track catalog at index " + i);
            }

            validated.add(new AudioTrackCatalogEntry(
                    id,
                    objectKey,
                    title,
                    artist,
                    entry.durationSeconds(),
                    licenseName,
                    licenseUrl,
                    sourceUrl
            ));
        }

        return Collections.unmodifiableList(validated);
    }

    private static String requireNonBlank(String value, String field, int index) {
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Audio track catalog entry at index " + index + " is missing required field '" + field + "'");
        }
        return value.trim();
    }

    private static String validateObjectKey(String value, int index) {
        String key = requireNonBlank(value, "objectKey", index);
        if (key.startsWith("/") || key.contains("..")) {
            throw new IllegalStateException("Audio track catalog entry at index " + index + " has invalid objectKey");
        }
        return key;
    }

    private static String validateHttpsUrl(String value, String field, int index) {
        String url = requireNonBlank(value, field, index);
        try {
            URI uri = new URI(url);
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || uri.getHost().isBlank()) {
                throw new IllegalStateException(
                        "Audio track catalog entry at index " + index + " field '" + field + "' must be a valid https URL"
                );
            }
            return url;
        } catch (URISyntaxException ex) {
            throw new IllegalStateException(
                    "Audio track catalog entry at index " + index + " field '" + field + "' is not a valid URI",
                    ex
            );
        }
    }
}
