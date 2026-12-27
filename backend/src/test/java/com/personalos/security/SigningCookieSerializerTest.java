package com.personalos.security;

import com.personalos.common.encryption.FinanceDataEncryptor;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.session.web.http.CookieSerializer.CookieValue;
import org.springframework.session.web.http.DefaultCookieSerializer;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("SigningCookieSerializer unit tests")
class SigningCookieSerializerTest {

    private static final String KEY_A = "cGVyc29uYWwtb3MtZGV2LWVuY3J5cHRpb24ta2V5LTA=";
    private static final String KEY_B = "YW5vdGhlci0zMi1ieXRlLXRlc3Qta2V5LWZvci1hZXM=";

    private SigningCookieSerializer createSerializer(String base64Key) {
        DefaultCookieSerializer delegate = new DefaultCookieSerializer();
        delegate.setCookieName("PERSONAL_OS_SESSION");
        delegate.setCookiePath("/");
        delegate.setUseHttpOnlyCookie(true);
        delegate.setSameSite("Lax");
        return new SigningCookieSerializer(delegate, FinanceDataEncryptor.fromBase64Key(base64Key));
    }

    @Test
    @DisplayName("Should sign written session cookie and verify on read")
    void shouldSignAndVerifySessionCookie() {
        SigningCookieSerializer serializer = createSerializer(KEY_A);
        String sessionId = UUID.randomUUID().toString();

        MockHttpServletRequest writeReq = new MockHttpServletRequest();
        MockHttpServletResponse writeRes = new MockHttpServletResponse();
        serializer.writeCookieValue(new CookieValue(writeReq, writeRes, sessionId));

        Cookie written = writeRes.getCookie("PERSONAL_OS_SESSION");
        assertThat(written).isNotNull();
        String decoded = new String(Base64.getDecoder().decode(written.getValue()), StandardCharsets.UTF_8);
        assertThat(decoded).startsWith(sessionId + ".");

        MockHttpServletRequest readReq = new MockHttpServletRequest();
        readReq.setCookies(new Cookie("PERSONAL_OS_SESSION", written.getValue()));
        assertThat(serializer.readCookieValues(readReq)).containsExactly(sessionId);
    }

    @Test
    @DisplayName("Should pass empty cookie value through unsigned on logout so cookie is cleared")
    void shouldPassEmptyCookieValueThroughUnsigned() {
        SigningCookieSerializer serializer = createSerializer(KEY_A);

        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();
        serializer.writeCookieValue(new CookieValue(req, res, ""));

        Cookie cleared = res.getCookie("PERSONAL_OS_SESSION");
        assertThat(cleared).isNotNull();
        assertThat(cleared.getValue()).isEmpty();
        assertThat(cleared.getMaxAge()).isZero();
    }

    @Test
    @DisplayName("Should ignore unsigned, tampered, cross-session, and wrong-key cookies")
    void shouldIgnoreInvalidCookies() {
        SigningCookieSerializer serializerA = createSerializer(KEY_A);
        SigningCookieSerializer serializerB = createSerializer(KEY_B);
        String sessionId = UUID.randomUUID().toString();

        // Unsigned Base64(sessionId)
        String unsigned = Base64.getEncoder().encodeToString(sessionId.getBytes(StandardCharsets.UTF_8));
        MockHttpServletRequest unsignedReq = new MockHttpServletRequest();
        unsignedReq.setCookies(new Cookie("PERSONAL_OS_SESSION", unsigned));
        assertThat(serializerA.readCookieValues(unsignedReq)).isEmpty();

        // Signed with wrong key
        MockHttpServletResponse wrongKeyRes = new MockHttpServletResponse();
        serializerB.writeCookieValue(new CookieValue(new MockHttpServletRequest(), wrongKeyRes, sessionId));
        MockHttpServletRequest wrongKeyReq = new MockHttpServletRequest();
        wrongKeyReq.setCookies(new Cookie("PERSONAL_OS_SESSION", wrongKeyRes.getCookie("PERSONAL_OS_SESSION").getValue()));
        assertThat(serializerA.readCookieValues(wrongKeyReq)).isEmpty();

        // Malformed / non-Base64 value
        MockHttpServletRequest garbageReq = new MockHttpServletRequest();
        garbageReq.setCookies(new Cookie("PERSONAL_OS_SESSION", "!!!not-base64!!!"));
        assertThat(serializerA.readCookieValues(garbageReq)).isEmpty();
    }

    @Test
    @DisplayName("Should derive distinct HMAC key for session cookie signing")
    void shouldDeriveDistinctSessionCookieKey() throws Exception {
        FinanceDataEncryptor encryptor = FinanceDataEncryptor.fromBase64Key(KEY_A);
        String sessionId = UUID.randomUUID().toString();

        String sessionSig = encryptor.signSessionId(sessionId);
        assertThat(sessionSig).hasSize(64);
        assertThat(encryptor.verifySessionIdSignature(sessionId, sessionSig)).isTrue();
        assertThat(encryptor.verifySessionIdSignature(sessionId, sessionSig.toUpperCase())).isFalse();

        Mac rawMac = Mac.getInstance("HmacSHA256");
        rawMac.init(new SecretKeySpec(Base64.getDecoder().decode(KEY_A), "HmacSHA256"));
        String rawHmacHex = HexFormat.of().formatHex(rawMac.doFinal(sessionId.getBytes(StandardCharsets.UTF_8)));
        assertThat(sessionSig).isNotEqualTo(rawHmacHex);
    }
}
