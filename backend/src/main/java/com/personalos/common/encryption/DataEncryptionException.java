package com.personalos.common.encryption;

public class DataEncryptionException extends RuntimeException {

    public DataEncryptionException(String message) {
        super(message);
    }

    public DataEncryptionException(String message, Throwable cause) {
        super(message, cause);
    }
}
