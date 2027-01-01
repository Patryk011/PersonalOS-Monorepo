package com.personalos.security;

import com.personalos.common.exception.ApiProblemDetail;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.util.List;
import java.util.OptionalLong;

@Slf4j
@RequiredArgsConstructor
public class AccountRateLimitFilter extends OncePerRequestFilter {

    private final AccountRateLimiter accountRateLimiter;
    private final JsonMapper jsonMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri == null || !uri.startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getPrincipal() instanceof AuthenticatedUser user) {
            OptionalLong retryAfter = accountRateLimiter.tryConsume(user.userId());
            if (retryAfter.isPresent()) {
                long retryAfterSeconds = retryAfter.getAsLong();
                log.atWarn()
                        .addKeyValue("userId", user.userId().toString())
                        .addKeyValue("path", request.getRequestURI())
                        .addKeyValue("retryAfterSeconds", retryAfterSeconds)
                        .log("Account rate limit exceeded");

                ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "rate-limit-exceeded",
                        "Too many requests",
                        "Too many requests for this account. Try again later.",
                        "RATE_LIMIT_EXCEEDED",
                        request.getRequestURI(),
                        List.of()
                );
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
                response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfterSeconds));
                jsonMapper.writeValue(response.getOutputStream(), problem);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
