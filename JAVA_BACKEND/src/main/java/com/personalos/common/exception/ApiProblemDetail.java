package com.personalos.common.exception;

import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

import java.net.URI;
import java.util.List;

@Schema(
        name = "ApiProblemDetail",
        description = "RFC 9457 Problem Details error response returned with Content-Type application/problem+json."
)
public record ApiProblemDetail(
        @Schema(description = "Problem type URI", example = "https://personalos.app/problems/validation-error", requiredMode = Schema.RequiredMode.REQUIRED)
        String type,

        @Schema(description = "Short human-readable summary", example = "Validation failed", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "HTTP status code", example = "400", requiredMode = Schema.RequiredMode.REQUIRED)
        int status,

        @Schema(description = "Human-readable explanation", example = "One or more fields are invalid", requiredMode = Schema.RequiredMode.REQUIRED)
        String detail,

        @Schema(description = "Request path that produced this error", example = "/api/v1/auth/register", requiredMode = Schema.RequiredMode.REQUIRED)
        String instance,

        @Schema(description = "Stable machine-readable error code", example = "VALIDATION_ERROR", requiredMode = Schema.RequiredMode.REQUIRED)
        String code,

        @Schema(description = "Optional list of field-level validation errors", nullable = true)
        List<ValidationFieldError> errors
) {

    private static final String PROBLEM_TYPE_BASE = "https://personalos.app/problems/";

    public static ProblemDetail toSpringProblemDetail(
            HttpStatus status,
            String slug,
            String title,
            String detail,
            String code,
            String instance,
            List<ValidationFieldError> errors
    ) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create(PROBLEM_TYPE_BASE + slug));
        problem.setTitle(title);
        if (instance != null && !instance.isBlank()) {
            problem.setInstance(URI.create(instance));
        }
        problem.setProperty("code", code);
        if (errors != null && !errors.isEmpty()) {
            problem.setProperty("errors", errors);
        }
        return problem;
    }
}
