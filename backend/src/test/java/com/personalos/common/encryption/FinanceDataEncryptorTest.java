package com.personalos.common.encryption;

import com.personalos.PersonalOsApplication;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("FinanceDataEncryptor crypto and startup key validation")
class FinanceDataEncryptorTest {

    private static final String KEY_A = "cGVyc29uYWwtb3MtZGV2LWVuY3J5cHRpb24ta2V5LTA=";
    private static final String KEY_B = "YW5vdGhlci0zMi1ieXRlLXRlc3Qta2V5LWZvci1hZXM=";

    @Test
    @DisplayName("Should round-trip strings and fixed-length 8-byte longs with unique nonces")
    void shouldRoundTripStringsAndFixedLengthLongs() {
        FinanceDataEncryptor encryptor = FinanceDataEncryptor.fromBase64Key(KEY_A);

        String encString1 = encryptor.encryptString("Żywność & Pieczywo");
        String encString2 = encryptor.encryptString("Żywność & Pieczywo");
        assertThat(encString1).startsWith("v1:").doesNotContain("Żywność");
        assertThat(encString2).startsWith("v1:").isNotEqualTo(encString1);
        assertThat(encryptor.decryptString(encString1)).isEqualTo("Żywność & Pieczywo");
        assertThat(encryptor.decryptString(encString2)).isEqualTo("Żywność & Pieczywo");

        assertThat(encryptor.encryptString(null)).isNull();
        assertThat(encryptor.decryptString(null)).isNull();
        assertThat(encryptor.encryptLong(null)).isNull();
        assertThat(encryptor.decryptLong(null)).isNull();

        String encSmall1 = encryptor.encryptLong(1L);
        String encSmall2 = encryptor.encryptLong(1L);
        String encZero = encryptor.encryptLong(0L);
        String encLarge = encryptor.encryptLong(999_999_999_999L);

        assertThat(encSmall1).startsWith("v1:").isNotEqualTo(encSmall2);
        // 12-byte nonce + 8-byte long + 16-byte GCM tag = 36 bytes -> 48 Base64 chars + "v1:" = 51 chars
        assertThat(encSmall1).hasSize(51);
        assertThat(encSmall2).hasSize(51);
        assertThat(encZero).hasSize(51);
        assertThat(encLarge).hasSize(51);

        assertThat(encryptor.decryptLong(encSmall1)).isEqualTo(1L);
        assertThat(encryptor.decryptLong(encZero)).isEqualTo(0L);
        assertThat(encryptor.decryptLong(encLarge)).isEqualTo(999_999_999_999L);
    }

    @Test
    @DisplayName("Should reject tampered ciphertexts, malformed tokens, and wrong keys with exception")
    void shouldFailOnTamperedCiphertextOrWrongKey() {
        FinanceDataEncryptor encryptorA = FinanceDataEncryptor.fromBase64Key(KEY_A);
        FinanceDataEncryptor encryptorB = FinanceDataEncryptor.fromBase64Key(KEY_B);

        String encryptedText = encryptorA.encryptString("Rent");
        String encryptedAmount = encryptorA.encryptLong(250_000L);

        // Wrong key fails
        assertThatThrownBy(() -> encryptorB.decryptString(encryptedText))
                .isInstanceOf(DataEncryptionException.class)
                .hasMessageNotContaining("Rent")
                .hasMessageNotContaining(encryptedText);
        assertThatThrownBy(() -> encryptorB.decryptLong(encryptedAmount))
                .isInstanceOf(DataEncryptionException.class)
                .hasMessageNotContaining("250000")
                .hasMessageNotContaining(encryptedAmount);

        // Tampered ciphertext fails
        byte[] raw = Base64.getDecoder().decode(encryptedAmount.substring(3));
        raw[raw.length - 1] ^= 0x01;
        String tampered = "v1:" + Base64.getEncoder().encodeToString(raw);
        assertThatThrownBy(() -> encryptorA.decryptLong(tampered))
                .isInstanceOf(DataEncryptionException.class);

        // Missing prefix / invalid Base64 / truncated / wrong plaintext length
        assertThatThrownBy(() -> encryptorA.decryptString("Rent"))
                .isInstanceOf(DataEncryptionException.class);
        assertThatThrownBy(() -> encryptorA.decryptLong("v1:not-valid-base64!!!"))
                .isInstanceOf(DataEncryptionException.class);
        assertThatThrownBy(() -> encryptorA.decryptString("v1:" + Base64.getEncoder().encodeToString(new byte[10])))
                .isInstanceOf(DataEncryptionException.class);
        assertThatThrownBy(() -> encryptorA.decryptLong(encryptedText))
                .isInstanceOf(DataEncryptionException.class);
    }

    @Test
    @DisplayName("Should derive distinct HMAC key for category name_key and scope by userId")
    void shouldDeriveDistinctHmacKeyForCategoryNameKey() throws Exception {
        FinanceDataEncryptor encryptor = FinanceDataEncryptor.fromBase64Key(KEY_A);
        UUID userA = UUID.randomUUID();
        UUID userB = UUID.randomUUID();

        String keyFoodUpper = encryptor.computeCategoryNameKey(userA, "Food");
        String keyFoodLower = encryptor.computeCategoryNameKey(userA, "  food ");
        String keyFoodUserB = encryptor.computeCategoryNameKey(userB, "Food");

        assertThat(keyFoodUpper)
                .hasSize(64)
                .isEqualTo(keyFoodLower)
                .isNotEqualTo(keyFoodUserB)
                .doesNotContain("food");

        // Verify HMAC key is derived rather than reusing the raw AES master key
        Mac rawMac = Mac.getInstance("HmacSHA256");
        rawMac.init(new SecretKeySpec(Base64.getDecoder().decode(KEY_A), "HmacSHA256"));
        String rawHmacHex = HexFormat.of().formatHex(
                rawMac.doFinal((userA + ":food").getBytes(StandardCharsets.UTF_8))
        );
        assertThat(keyFoodUpper).isNotEqualTo(rawHmacHex);
    }

    @Test
    @DisplayName("Should reject missing, non-Base64, or wrong-length keys without printing secret value")
    void shouldRejectInvalidKeysWithoutLeakingSecret() {
        String shortSecret = Base64.getEncoder().encodeToString("too-short-secret".getBytes(StandardCharsets.UTF_8));
        String badBase64Secret = "not-base64-secret-value!!!";

        assertThatThrownBy(() -> FinanceDataEncryptor.fromBase64Key(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DATA_ENCRYPTION_KEY");
        assertThatThrownBy(() -> FinanceDataEncryptor.fromBase64Key("   "))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DATA_ENCRYPTION_KEY");
        assertThatThrownBy(() -> FinanceDataEncryptor.fromBase64Key(shortSecret))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("32 bytes")
                .hasMessageNotContaining(shortSecret);
        assertThatThrownBy(() -> FinanceDataEncryptor.fromBase64Key(badBase64Secret))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Base64")
                .hasMessageNotContaining(badBase64Secret);

        assertThat(new EncryptionProperties(KEY_A).toString())
                .doesNotContain(KEY_A);
    }

    @Test
    @DisplayName("Backend context must fail to start when DATA_ENCRYPTION_KEY is missing")
    void shouldFailApplicationStartupWithoutEncryptionKey() {
        assertThatThrownBy(() -> new SpringApplicationBuilder(PersonalOsApplication.class)
                .run(
                        "--app.encryption.key=",
                        "--server.port=0",
                        "--app.notifications.scheduler-enabled=false",
                        "--spring.datasource.url=jdbc:h2:mem:no_key_boot_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
                        "--spring.datasource.driver-class-name=org.h2.Driver",
                        "--spring.datasource.username=sa",
                        "--spring.datasource.password="
                )
                .close())
                .hasRootCauseInstanceOf(IllegalStateException.class)
                .hasRootCauseMessage(
                        "Missing required encryption key: set DATA_ENCRYPTION_KEY (app.encryption.key) "
                                + "to a Base64-encoded 32-byte key."
                );
    }
}
