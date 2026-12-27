package com.personalos.common.encryption;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

@Component
public class FinanceDataEncryptor {

    private static final String VERSION_PREFIX = "v1:";
    private static final String AES_ALGORITHM = "AES";
    private static final String AES_GCM_TRANSFORMATION = "AES/GCM/NoPadding";
    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final byte[] CATEGORY_KEY_DERIVATION_LABEL =
            "personal-os:finance-category-name-key:v1".getBytes(StandardCharsets.UTF_8);
    private static final byte[] SESSION_COOKIE_KEY_DERIVATION_LABEL =
            "personal-os:session-cookie:v1".getBytes(StandardCharsets.UTF_8);

    private static final int AES_KEY_BYTES = 32;
    private static final int NONCE_BYTES = 12;
    private static final int GCM_TAG_BITS = 128;
    private static final int GCM_TAG_BYTES = GCM_TAG_BITS / Byte.SIZE;

    private final SecretKey aesKey;
    private final SecretKey categoryHmacKey;
    private final SecretKey sessionCookieHmacKey;
    private final SecureRandom secureRandom = new SecureRandom();

    @Autowired
    public FinanceDataEncryptor(EncryptionProperties properties) {
        this(properties != null ? properties.key() : null);
    }

    private FinanceDataEncryptor(String base64Key) {
        if (base64Key == null || base64Key.isBlank()) {
            throw new IllegalStateException(
                    "Missing required encryption key: set DATA_ENCRYPTION_KEY (app.encryption.key) "
                            + "to a Base64-encoded 32-byte key."
            );
        }

        byte[] masterKey;
        try {
            masterKey = Base64.getDecoder().decode(base64Key.trim());
        } catch (IllegalArgumentException ex) {
            throw new IllegalStateException(
                    "Invalid encryption key: DATA_ENCRYPTION_KEY (app.encryption.key) must be valid Base64."
            );
        }

        if (masterKey.length != AES_KEY_BYTES) {
            int actualLength = masterKey.length;
            Arrays.fill(masterKey, (byte) 0);
            throw new IllegalStateException(
                    "Invalid encryption key length: DATA_ENCRYPTION_KEY (app.encryption.key) must decode to "
                            + AES_KEY_BYTES + " bytes, got " + actualLength + " bytes."
            );
        }

        try {
            this.aesKey = new SecretKeySpec(masterKey, AES_ALGORITHM);
            this.categoryHmacKey = deriveHmacKey(masterKey, CATEGORY_KEY_DERIVATION_LABEL);
            this.sessionCookieHmacKey = deriveHmacKey(masterKey, SESSION_COOKIE_KEY_DERIVATION_LABEL);
        } finally {
            Arrays.fill(masterKey, (byte) 0);
        }
    }

    public static FinanceDataEncryptor fromBase64Key(String base64Key) {
        return new FinanceDataEncryptor(base64Key);
    }

    public String encryptString(String plaintext) {
        if (plaintext == null) {
            return null;
        }
        return encryptBytes(plaintext.getBytes(StandardCharsets.UTF_8));
    }

    public String decryptString(String ciphertext) {
        if (ciphertext == null) {
            return null;
        }
        byte[] plaintext = decryptBytes(ciphertext);
        return new String(plaintext, StandardCharsets.UTF_8);
    }

    public String encryptLong(Long value) {
        if (value == null) {
            return null;
        }
        byte[] fixedBytes = ByteBuffer.allocate(Long.BYTES).putLong(value).array();
        return encryptBytes(fixedBytes);
    }

    public Long decryptLong(String ciphertext) {
        if (ciphertext == null) {
            return null;
        }
        byte[] plaintext = decryptBytes(ciphertext);
        if (plaintext.length != Long.BYTES) {
            throw new DataEncryptionException("Encrypted numeric payload has invalid length");
        }
        return ByteBuffer.wrap(plaintext).getLong();
    }

    public String computeCategoryNameKey(UUID userId, String categoryName) {
        Objects.requireNonNull(userId, "userId must not be null");
        Objects.requireNonNull(categoryName, "categoryName must not be null");
        String normalized = categoryName.trim().toLowerCase(Locale.ROOT);
        byte[] input = (userId + ":" + normalized).getBytes(StandardCharsets.UTF_8);
        return HexFormat.of().formatHex(hmacSha256(categoryHmacKey, input));
    }

    public String signSessionId(String sessionId) {
        Objects.requireNonNull(sessionId, "sessionId must not be null");
        byte[] mac = hmacSha256(sessionCookieHmacKey, sessionId.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(mac);
    }

    public boolean verifySessionIdSignature(String sessionId, String providedSignature) {
        if (sessionId == null || sessionId.isEmpty() || providedSignature == null || providedSignature.isEmpty()) {
            return false;
        }
        String expected = signSessionId(sessionId);
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                providedSignature.getBytes(StandardCharsets.UTF_8)
        );
    }

    private String encryptBytes(byte[] plaintext) {
        byte[] nonce = new byte[NONCE_BYTES];
        secureRandom.nextBytes(nonce);
        try {
            Cipher cipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_BITS, nonce));
            byte[] encrypted = cipher.doFinal(plaintext);

            byte[] combined = new byte[NONCE_BYTES + encrypted.length];
            System.arraycopy(nonce, 0, combined, 0, NONCE_BYTES);
            System.arraycopy(encrypted, 0, combined, NONCE_BYTES, encrypted.length);
            return VERSION_PREFIX + Base64.getEncoder().encodeToString(combined);
        } catch (GeneralSecurityException ex) {
            throw new DataEncryptionException("Failed to encrypt protected data", ex);
        }
    }

    private byte[] decryptBytes(String token) {
        if (!token.startsWith(VERSION_PREFIX)) {
            throw new DataEncryptionException("Unsupported or malformed encrypted payload format");
        }
        byte[] combined;
        try {
            combined = Base64.getDecoder().decode(token.substring(VERSION_PREFIX.length()));
        } catch (IllegalArgumentException ex) {
            throw new DataEncryptionException("Malformed encrypted payload encoding");
        }
        if (combined.length < NONCE_BYTES + GCM_TAG_BYTES) {
            throw new DataEncryptionException("Truncated encrypted payload");
        }
        try {
            Cipher cipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_BITS, combined, 0, NONCE_BYTES));
            return cipher.doFinal(combined, NONCE_BYTES, combined.length - NONCE_BYTES);
        } catch (GeneralSecurityException ex) {
            throw new DataEncryptionException("Failed to decrypt protected data");
        }
    }

    private static SecretKey deriveHmacKey(byte[] masterKey, byte[] label) {
        byte[] derived = hmacSha256(new SecretKeySpec(masterKey, HMAC_ALGORITHM), label);
        try {
            return new SecretKeySpec(derived, HMAC_ALGORITHM);
        } finally {
            Arrays.fill(derived, (byte) 0);
        }
    }

    private static byte[] hmacSha256(SecretKey key, byte[] input) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(key);
            return mac.doFinal(input);
        } catch (GeneralSecurityException ex) {
            throw new DataEncryptionException("Failed to compute integrity key", ex);
        }
    }
}
