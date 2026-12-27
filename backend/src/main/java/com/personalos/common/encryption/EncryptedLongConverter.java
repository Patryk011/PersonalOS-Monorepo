package com.personalos.common.encryption;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@Converter
@RequiredArgsConstructor
public class EncryptedLongConverter implements AttributeConverter<Long, String> {

    private final FinanceDataEncryptor encryptor;

    @Override
    public String convertToDatabaseColumn(Long attribute) {
        return encryptor.encryptLong(attribute);
    }

    @Override
    public Long convertToEntityAttribute(String dbData) {
        return encryptor.decryptLong(dbData);
    }
}
