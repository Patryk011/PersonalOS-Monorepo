package com.personalos.export;

import java.util.List;
import java.util.UUID;

public interface ModuleDataExporter {

    List<ExportedCsvFile> exportForUser(UUID userId);
}
