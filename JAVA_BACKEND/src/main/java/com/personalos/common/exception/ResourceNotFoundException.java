package com.personalos.common.exception;

public class ResourceNotFoundException extends RuntimeException {

    private final String code;

    public ResourceNotFoundException(String code, String message) {
        super(message);
        this.code = code;
    }

    public ResourceNotFoundException(String resourceName) {
        this("RESOURCE_NOT_FOUND", resourceName + " not found");
    }

    public String getCode() {
        return code;
    }
}
