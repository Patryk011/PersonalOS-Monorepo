package com.personalos.audio.service;

import java.time.Duration;

public interface AudioUrlPresigner {

    boolean isConfigured();

    String presignGetUrl(String objectKey, Duration ttl);
}
