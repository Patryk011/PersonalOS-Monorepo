package com.personalos.security;

import com.personalos.common.exception.ApiProblemDetail;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ProblemAccessDeniedHandler implements AccessDeniedHandler {

    private final JsonMapper jsonMapper;

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException
    ) throws IOException {
        boolean isCsrf = accessDeniedException instanceof CsrfException;
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.FORBIDDEN,
                isCsrf ? "invalid-csrf-token" : "forbidden",
                isCsrf ? "Invalid CSRF token" : "Forbidden",
                isCsrf ? "Missing or invalid X-XSRF-TOKEN header" : "You do not have permission to perform this action",
                isCsrf ? "CSRF_INVALID" : "FORBIDDEN",
                request.getRequestURI(),
                List.of()
        );
        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        jsonMapper.writeValue(response.getOutputStream(), problem);
    }
}
