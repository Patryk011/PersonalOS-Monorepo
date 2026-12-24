package com.personalos.export;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataExportServiceImpl implements DataExportService {

    private final List<ModuleDataExporter> exporters;

    @Override
    @Transactional(readOnly = true)
    public byte[] exportUserDataZip(UUID userId) {
        List<ExportedCsvFile> files = exporters.stream()
                .flatMap(exporter -> exporter.exportForUser(userId).stream())
                .sorted(Comparator.comparing(ExportedCsvFile::filename))
                .toList();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ZipOutputStream zos = new ZipOutputStream(baos, StandardCharsets.UTF_8)) {
            for (ExportedCsvFile file : files) {
                ZipEntry entry = new ZipEntry(file.filename());
                zos.putNextEntry(entry);
                zos.write(file.content().getBytes(StandardCharsets.UTF_8));
                zos.closeEntry();
            }
        } catch (IOException ex) {
            throw new UncheckedIOException("Failed to build user data export archive", ex);
        }

        log.atInfo()
                .addKeyValue("userId", userId.toString())
                .addKeyValue("fileCount", files.size())
                .log("User data export generated");
        return baos.toByteArray();
    }
}
