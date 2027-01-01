package com.personalos.notification.service;

import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.math.BigInteger;
import java.net.URI;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.AlgorithmParameters;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECParameterSpec;
import java.security.spec.ECPoint;
import java.security.spec.ECPrivateKeySpec;
import java.security.spec.ECPublicKeySpec;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;

/**
 * Pure-JDK implementation of RFC 8291 (Web Push {@code aes128gcm} encryption)
 * and RFC 8292 (VAPID ES256 authentication) using P-256 ({@code secp256r1}).
 */
public final class WebPushCrypto {

    private static final String CURVE_NAME = "secp256r1";
    private static final int UNCOMPRESSED_POINT_LENGTH = 65;
    private static final int COORDINATE_LENGTH = 32;
    private static final int AUTH_SECRET_LENGTH = 16;
    private static final int SALT_LENGTH = 16;
    private static final int CEK_LENGTH = 16;
    private static final int NONCE_LENGTH = 12;
    private static final int RECORD_SIZE = 4096;
    private static final int GCM_TAG_BITS = 128;
    private static final long VAPID_TTL_SECONDS = 12 * 3600L;

    private static final byte[] WEBPUSH_INFO_PREFIX = "WebPush: info\0".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] CEK_INFO = "Content-Encoding: aes128gcm\0".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] NONCE_INFO = "Content-Encoding: nonce\0".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] JWT_HEADER_B64 = Base64.getUrlEncoder().withoutPadding()
            .encode("{\"typ\":\"JWT\",\"alg\":\"ES256\"}".getBytes(StandardCharsets.UTF_8));

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final ECParameterSpec P256_PARAMS = initP256Params();

    private WebPushCrypto() {}

    public static byte[] decodeBase64Url(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Base64url value must not be blank");
        }
        return Base64.getUrlDecoder().decode(value.trim());
    }

    public static String encodeBase64Url(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static ECPublicKey decodeUncompressedPublicKey(String base64Url) {
        byte[] raw = decodeBase64Url(base64Url);
        return decodeUncompressedPublicKeyBytes(raw);
    }

    public static ECPublicKey decodeUncompressedPublicKeyBytes(byte[] raw) {
        if (raw.length != UNCOMPRESSED_POINT_LENGTH || raw[0] != 0x04) {
            throw new IllegalArgumentException("Expected 65-byte uncompressed P-256 public key");
        }
        BigInteger x = new BigInteger(1, Arrays.copyOfRange(raw, 1, 1 + COORDINATE_LENGTH));
        BigInteger y = new BigInteger(1, Arrays.copyOfRange(raw, 1 + COORDINATE_LENGTH, UNCOMPRESSED_POINT_LENGTH));
        ECPoint point = new ECPoint(x, y);
        validatePointOnCurve(point);
        try {
            KeyFactory kf = KeyFactory.getInstance("EC");
            return (ECPublicKey) kf.generatePublic(new ECPublicKeySpec(point, P256_PARAMS));
        } catch (GeneralSecurityException ex) {
            throw new IllegalArgumentException("Invalid P-256 public key", ex);
        }
    }

    public static byte[] encodeUncompressedPublicKey(ECPublicKey publicKey) {
        ECPoint w = publicKey.getW();
        byte[] x = toFixed32(w.getAffineX());
        byte[] y = toFixed32(w.getAffineY());
        byte[] out = new byte[UNCOMPRESSED_POINT_LENGTH];
        out[0] = 0x04;
        System.arraycopy(x, 0, out, 1, COORDINATE_LENGTH);
        System.arraycopy(y, 0, out, 1 + COORDINATE_LENGTH, COORDINATE_LENGTH);
        return out;
    }

    public static ECPrivateKey decodeVapidPrivateKey(String base64Url) {
        byte[] raw = decodeBase64Url(base64Url);
        try {
            KeyFactory kf = KeyFactory.getInstance("EC");
            if (raw.length <= COORDINATE_LENGTH) {
                BigInteger s = new BigInteger(1, raw);
                if (s.signum() <= 0 || s.compareTo(P256_PARAMS.getOrder()) >= 0) {
                    throw new IllegalArgumentException("VAPID private key scalar out of P-256 range");
                }
                return (ECPrivateKey) kf.generatePrivate(new ECPrivateKeySpec(s, P256_PARAMS));
            }
            return (ECPrivateKey) kf.generatePrivate(new PKCS8EncodedKeySpec(raw));
        } catch (GeneralSecurityException ex) {
            throw new IllegalArgumentException("Invalid VAPID P-256 private key", ex);
        }
    }

    public static byte[] decodeAuthSecret(String base64Url) {
        byte[] raw = decodeBase64Url(base64Url);
        if (raw.length != AUTH_SECRET_LENGTH) {
            throw new IllegalArgumentException("Expected 16-byte Web Push auth secret");
        }
        return raw;
    }

    /**
     * Encrypts UTF-8 payload bytes using RFC 8291 ({@code aes128gcm}).
     */
    public static byte[] encryptAes128Gcm(byte[] plaintext, String uaPublicKeyB64, String authSecretB64) {
        try {
            byte[] uaPublicBytes = decodeBase64Url(uaPublicKeyB64);
            ECPublicKey uaPublicKey = decodeUncompressedPublicKeyBytes(uaPublicBytes);
            byte[] authSecret = decodeAuthSecret(authSecretB64);

            KeyPair ephemeral = generateP256KeyPair();
            byte[] asPublicBytes = encodeUncompressedPublicKey((ECPublicKey) ephemeral.getPublic());
            byte[] salt = new byte[SALT_LENGTH];
            SECURE_RANDOM.nextBytes(salt);

            byte[] ecdhSecret = computeEcdhSecret(ephemeral.getPrivate(), uaPublicKey);
            byte[] ikm = deriveIkm(ecdhSecret, authSecret, uaPublicBytes, asPublicBytes);
            byte[] prk = hmacSha256(salt, ikm);
            byte[] cek = hkdfExpand(prk, CEK_INFO, CEK_LENGTH);
            byte[] nonce = hkdfExpand(prk, NONCE_INFO, NONCE_LENGTH);

            byte[] padded = new byte[plaintext.length + 1];
            System.arraycopy(plaintext, 0, padded, 0, plaintext.length);
            padded[plaintext.length] = 0x02; // final record delimiter per RFC 8188

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(cek, "AES"), new GCMParameterSpec(GCM_TAG_BITS, nonce));
            byte[] ciphertext = cipher.doFinal(padded);

            ByteBuffer output = ByteBuffer.allocate(SALT_LENGTH + 4 + 1 + UNCOMPRESSED_POINT_LENGTH + ciphertext.length);
            output.put(salt);
            output.putInt(RECORD_SIZE);
            output.put((byte) UNCOMPRESSED_POINT_LENGTH);
            output.put(asPublicBytes);
            output.put(ciphertext);
            return output.array();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Failed to encrypt Web Push payload", ex);
        }
    }

    /**
     * Decrypts an RFC 8291 ({@code aes128gcm}) payload (used for verification in tests).
     */
    public static byte[] decryptAes128Gcm(
            byte[] encryptedBody,
            ECPrivateKey uaPrivateKey,
            byte[] uaPublicBytes,
            byte[] authSecret
    ) {
        try {
            if (encryptedBody.length < SALT_LENGTH + 4 + 1 + UNCOMPRESSED_POINT_LENGTH + 17) {
                throw new IllegalArgumentException("Encrypted Web Push payload is too short");
            }
            ByteBuffer buf = ByteBuffer.wrap(encryptedBody);
            byte[] salt = new byte[SALT_LENGTH];
            buf.get(salt);
            buf.getInt(); // record size
            int idLen = Byte.toUnsignedInt(buf.get());
            if (idLen != UNCOMPRESSED_POINT_LENGTH) {
                throw new IllegalArgumentException("Unexpected keyid length: " + idLen);
            }
            byte[] asPublicBytes = new byte[UNCOMPRESSED_POINT_LENGTH];
            buf.get(asPublicBytes);
            byte[] ciphertext = new byte[buf.remaining()];
            buf.get(ciphertext);

            ECPublicKey asPublicKey = decodeUncompressedPublicKeyBytes(asPublicBytes);
            byte[] ecdhSecret = computeEcdhSecret(uaPrivateKey, asPublicKey);
            byte[] ikm = deriveIkm(ecdhSecret, authSecret, uaPublicBytes, asPublicBytes);
            byte[] prk = hmacSha256(salt, ikm);
            byte[] cek = hkdfExpand(prk, CEK_INFO, CEK_LENGTH);
            byte[] nonce = hkdfExpand(prk, NONCE_INFO, NONCE_LENGTH);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(cek, "AES"), new GCMParameterSpec(GCM_TAG_BITS, nonce));
            byte[] padded = cipher.doFinal(ciphertext);

            int end = padded.length - 1;
            while (end >= 0 && padded[end] == 0x00) {
                end--;
            }
            if (end < 0 || padded[end] != 0x02) {
                throw new IllegalArgumentException("Invalid RFC 8188 record delimiter");
            }
            return Arrays.copyOf(padded, end);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Failed to decrypt Web Push payload", ex);
        }
    }

    /**
     * Builds the RFC 8292 {@code Authorization: vapid t=..., k=...} header value.
     */
    public static String buildVapidAuthorizationHeader(
            URI endpoint,
            String subject,
            String vapidPublicKeyB64,
            ECPrivateKey vapidPrivateKey,
            Instant now
    ) {
        String audience = endpoint.getScheme().toLowerCase() + "://" + endpoint.getHost().toLowerCase();
        if (endpoint.getPort() != -1 && endpoint.getPort() != 443) {
            audience += ":" + endpoint.getPort();
        }
        long exp = now.getEpochSecond() + VAPID_TTL_SECONDS;
        String claimsJson = "{\"aud\":\"" + escapeJson(audience)
                + "\",\"exp\":" + exp
                + ",\"sub\":\"" + escapeJson(subject) + "\"}";
        byte[] claimsB64 = Base64.getUrlEncoder().withoutPadding()
                .encode(claimsJson.getBytes(StandardCharsets.UTF_8));

        String signingInput = new String(JWT_HEADER_B64, StandardCharsets.US_ASCII)
                + "."
                + new String(claimsB64, StandardCharsets.US_ASCII);
        try {
            Signature sig = Signature.getInstance("SHA256withECDSAinP1363Format");
            sig.initSign(vapidPrivateKey, SECURE_RANDOM);
            sig.update(signingInput.getBytes(StandardCharsets.US_ASCII));
            String signatureB64 = encodeBase64Url(sig.sign());
            String jwt = signingInput + "." + signatureB64;
            return "vapid t=" + jwt + ", k=" + vapidPublicKeyB64.trim();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Failed to sign VAPID JWT", ex);
        }
    }

    public static KeyPair generateP256KeyPair() {
        try {
            KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC");
            kpg.initialize(new ECGenParameterSpec(CURVE_NAME), SECURE_RANDOM);
            return kpg.generateKeyPair();
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Failed to generate P-256 key pair", ex);
        }
    }

    public static byte[] encodePrivateKeyScalar(ECPrivateKey privateKey) {
        return toFixed32(privateKey.getS());
    }

    private static byte[] computeEcdhSecret(PrivateKey privateKey, PublicKey publicKey) throws GeneralSecurityException {
        KeyAgreement agreement = KeyAgreement.getInstance("ECDH");
        agreement.init(privateKey);
        agreement.doPhase(publicKey, true);
        return agreement.generateSecret();
    }

    private static byte[] deriveIkm(
            byte[] ecdhSecret,
            byte[] authSecret,
            byte[] uaPublicBytes,
            byte[] asPublicBytes
    ) throws GeneralSecurityException {
        byte[] prkKey = hmacSha256(authSecret, ecdhSecret);
        ByteArrayOutputStream info = new ByteArrayOutputStream(
                WEBPUSH_INFO_PREFIX.length + uaPublicBytes.length + asPublicBytes.length
        );
        info.writeBytes(WEBPUSH_INFO_PREFIX);
        info.writeBytes(uaPublicBytes);
        info.writeBytes(asPublicBytes);
        return hkdfExpand(prkKey, info.toByteArray(), 32);
    }

    private static byte[] hkdfExpand(byte[] prk, byte[] info, int length) throws GeneralSecurityException {
        byte[] data = new byte[info.length + 1];
        System.arraycopy(info, 0, data, 0, info.length);
        data[info.length] = 0x01;
        byte[] full = hmacSha256(prk, data);
        return Arrays.copyOf(full, length);
    }

    private static byte[] hmacSha256(byte[] key, byte[] data) throws GeneralSecurityException {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        return mac.doFinal(data);
    }

    private static void validatePointOnCurve(ECPoint point) {
        BigInteger p = ((java.security.spec.ECFieldFp) P256_PARAMS.getCurve().getField()).getP();
        BigInteger a = P256_PARAMS.getCurve().getA();
        BigInteger b = P256_PARAMS.getCurve().getB();
        BigInteger x = point.getAffineX();
        BigInteger y = point.getAffineY();
        if (x.signum() < 0 || x.compareTo(p) >= 0 || y.signum() < 0 || y.compareTo(p) >= 0) {
            throw new IllegalArgumentException("EC public key coordinates out of field range");
        }
        BigInteger lhs = y.modPow(BigInteger.TWO, p);
        BigInteger rhs = x.modPow(BigInteger.valueOf(3), p).add(a.multiply(x)).add(b).mod(p);
        if (!lhs.equals(rhs)) {
            throw new IllegalArgumentException("EC public key point is not on secp256r1 curve");
        }
    }

    private static byte[] toFixed32(BigInteger value) {
        byte[] raw = value.toByteArray();
        byte[] fixed = new byte[COORDINATE_LENGTH];
        if (raw.length == COORDINATE_LENGTH) {
            return raw;
        }
        if (raw.length > COORDINATE_LENGTH) {
            System.arraycopy(raw, raw.length - COORDINATE_LENGTH, fixed, 0, COORDINATE_LENGTH);
        } else {
            System.arraycopy(raw, 0, fixed, COORDINATE_LENGTH - raw.length, raw.length);
        }
        return fixed;
    }

    private static String escapeJson(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private static ECParameterSpec initP256Params() {
        try {
            AlgorithmParameters params = AlgorithmParameters.getInstance("EC");
            params.init(new ECGenParameterSpec(CURVE_NAME));
            return params.getParameterSpec(ECParameterSpec.class);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("P-256 curve unavailable", ex);
        }
    }
}
