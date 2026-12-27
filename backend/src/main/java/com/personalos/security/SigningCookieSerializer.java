package com.personalos.security;

import com.personalos.common.encryption.FinanceDataEncryptor;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.session.web.http.CookieSerializer;

import java.util.ArrayList;
import java.util.List;

@RequiredArgsConstructor
public class SigningCookieSerializer implements CookieSerializer {

    private static final char SEPARATOR = '.';

    private final CookieSerializer delegate;
    private final FinanceDataEncryptor encryptor;

    @Override
    public void writeCookieValue(CookieValue cookieValue) {
        String rawValue = cookieValue.getCookieValue();
        if (rawValue == null || rawValue.isEmpty()) {
            delegate.writeCookieValue(cookieValue);
            return;
        }

        String signedValue = rawValue + SEPARATOR + encryptor.signSessionId(rawValue);
        CookieValue signedCookieValue = new CookieValue(
                cookieValue.getRequest(),
                cookieValue.getResponse(),
                signedValue
        );
        if (cookieValue.getCookieMaxAge() != -1) {
            signedCookieValue.setCookieMaxAge(cookieValue.getCookieMaxAge());
        }
        delegate.writeCookieValue(signedCookieValue);
    }

    @Override
    public List<String> readCookieValues(HttpServletRequest request) {
        List<String> rawValues = delegate.readCookieValues(request);
        if (rawValues.isEmpty()) {
            return rawValues;
        }

        List<String> verifiedSessionIds = new ArrayList<>(rawValues.size());
        for (String candidate : rawValues) {
            if (candidate == null || candidate.isEmpty()) {
                continue;
            }
            int separatorIndex = candidate.lastIndexOf(SEPARATOR);
            if (separatorIndex <= 0 || separatorIndex == candidate.length() - 1) {
                continue;
            }
            String sessionId = candidate.substring(0, separatorIndex);
            String signature = candidate.substring(separatorIndex + 1);
            if (encryptor.verifySessionIdSignature(sessionId, signature)) {
                verifiedSessionIds.add(sessionId);
            }
        }
        return verifiedSessionIds;
    }
}
