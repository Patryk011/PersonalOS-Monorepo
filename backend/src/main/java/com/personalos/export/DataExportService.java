package com.personalos.export;

import java.util.UUID;

public interface DataExportService {

    byte[] exportUserDataZip(UUID userId);
}
