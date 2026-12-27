package com.personalos.common.encryption;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.encryption")
public record EncryptionProperties(
        String key
) {
    @Override
    public String toString() {
        boolean configured = key != null && !key.isBlank();
        return "EncryptionProperties{configured=" + configured + "}";
    }
}
