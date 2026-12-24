package com.personalos.common.exception;

import java.util.List;

public class InvalidRequestException extends RuntimeException {

    private final String code;
    private final List<ValidationFieldError> fieldErrors;

    public InvalidRequestException(String code, String message) {
        this(code, message, List.of());
    }

    public InvalidRequestException(String code, String message, List<ValidationFieldError> fieldErrors) {
        super(message);
        this.code = code;
        this.fieldErrors = List.copyOf(fieldErrors);
    }

    public String getCode() {
        return code;
    }

    public List<ValidationFieldError> getFieldErrors() {
        return fieldErrors;
    }
}
