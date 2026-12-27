package com.personalos.common.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Slf4j
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ProblemDetail> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        List<ValidationFieldError> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldError)
                .toList();

        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.BAD_REQUEST,
                "validation-error",
                "Validation failed",
                "One or more fields failed validation",
                "VALIDATION_ERROR",
                request.getRequestURI(),
                errors
        );
        return problemResponse(HttpStatus.BAD_REQUEST, problem);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ProblemDetail> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request
    ) {
        List<ValidationFieldError> errors = ex.getConstraintViolations().stream()
                .map(v -> new ValidationFieldError(
                        v.getPropertyPath().toString(),
                        "INVALID_VALUE",
                        v.getMessage()
                ))
                .toList();

        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.BAD_REQUEST,
                "validation-error",
                "Validation failed",
                "One or more parameters failed validation",
                "VALIDATION_ERROR",
                request.getRequestURI(),
                errors
        );
        return problemResponse(HttpStatus.BAD_REQUEST, problem);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ProblemDetail> handleMissingParameter(
            MissingServletRequestParameterException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.BAD_REQUEST,
                "missing-parameter",
                "Missing required parameter",
                "Required parameter '" + ex.getParameterName() + "' is missing",
                "MISSING_PARAMETER",
                request.getRequestURI(),
                List.of(new ValidationFieldError(ex.getParameterName(), "REQUIRED", "Parameter is required"))
        );
        return problemResponse(HttpStatus.BAD_REQUEST, problem);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ProblemDetail> handleMalformedRequest(
            Exception ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.BAD_REQUEST,
                "malformed-request",
                "Malformed request",
                "Request body or parameter could not be parsed",
                "MALFORMED_REQUEST",
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.BAD_REQUEST, problem);
    }

    @ExceptionHandler(InvalidRequestException.class)
    public ResponseEntity<ProblemDetail> handleInvalidRequest(
            InvalidRequestException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.BAD_REQUEST,
                "invalid-request",
                "Invalid request",
                ex.getMessage(),
                ex.getCode(),
                request.getRequestURI(),
                ex.getFieldErrors()
        );
        return problemResponse(HttpStatus.BAD_REQUEST, problem);
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ProblemDetail> handleUnauthorized(
            UnauthorizedException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.UNAUTHORIZED,
                "unauthorized",
                "Unauthorized",
                ex.getMessage(),
                ex.getCode(),
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.UNAUTHORIZED, problem);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ProblemDetail> handleForbidden(
            ForbiddenException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.FORBIDDEN,
                "forbidden",
                "Forbidden",
                ex.getMessage(),
                ex.getCode(),
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.FORBIDDEN, problem);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ProblemDetail> handleNotFound(
            ResourceNotFoundException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.NOT_FOUND,
                "not-found",
                "Resource not found",
                ex.getMessage(),
                ex.getCode(),
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.NOT_FOUND, problem);
    }

    @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
    public ResponseEntity<ProblemDetail> handleNoResourceFound(
            Exception ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.NOT_FOUND,
                "not-found",
                "Endpoint not found",
                "The requested resource does not exist",
                "NOT_FOUND",
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.NOT_FOUND, problem);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ProblemDetail> handleMethodNotAllowed(
            HttpRequestMethodNotSupportedException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.METHOD_NOT_ALLOWED,
                "method-not-allowed",
                "Method not allowed",
                "HTTP method '" + ex.getMethod() + "' is not supported for this endpoint",
                "METHOD_NOT_ALLOWED",
                request.getRequestURI(),
                List.of()
        );
        ResponseEntity.BodyBuilder builder = ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED)
                .contentType(MediaType.APPLICATION_PROBLEM_JSON);
        Set<HttpMethod> supported = ex.getSupportedHttpMethods();
        if (supported != null && !supported.isEmpty()) {
            builder.allow(supported.toArray(HttpMethod[]::new));
        }
        return builder.body(problem);
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ProblemDetail> handleConflict(
            ConflictException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.CONFLICT,
                "conflict",
                "Conflict",
                ex.getMessage(),
                ex.getCode(),
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.CONFLICT, problem);
    }

    @ExceptionHandler(RateLimitExceededException.class)
    public ResponseEntity<ProblemDetail> handleRateLimit(
            RateLimitExceededException ex,
            HttpServletRequest request
    ) {
        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.TOO_MANY_REQUESTS,
                "rate-limit-exceeded",
                "Too many requests",
                ex.getMessage(),
                "RATE_LIMIT_EXCEEDED",
                request.getRequestURI(),
                List.of()
        );
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()))
                .body(problem);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ProblemDetail> handleUnexpected(
            Exception ex,
            HttpServletRequest request
    ) {
        log.atError()
                .addKeyValue("path", request.getRequestURI())
                .addKeyValue("method", request.getMethod())
                .addKeyValue("errorType", ex.getClass().getSimpleName())
                .setCause(ex)
                .log("Unhandled exception");

        ProblemDetail problem = ApiProblemDetail.toSpringProblemDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "internal-error",
                "Internal server error",
                "An unexpected error occurred",
                "INTERNAL_ERROR",
                request.getRequestURI(),
                List.of()
        );
        return problemResponse(HttpStatus.INTERNAL_SERVER_ERROR, problem);
    }

    private ResponseEntity<ProblemDetail> problemResponse(HttpStatus status, ProblemDetail problem) {
        return ResponseEntity.status(status)
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(problem);
    }

    private ValidationFieldError toFieldError(FieldError fieldError) {
        String rawCode = fieldError.getCode() != null ? fieldError.getCode() : "INVALID";
        String normalizedCode = rawCode.replaceAll("([a-z])([A-Z])", "$1_$2").toUpperCase(Locale.ROOT);
        String message = fieldError.getDefaultMessage() != null ? fieldError.getDefaultMessage() : "Invalid value";
        return new ValidationFieldError(fieldError.getField(), normalizedCode, message);
    }
}
