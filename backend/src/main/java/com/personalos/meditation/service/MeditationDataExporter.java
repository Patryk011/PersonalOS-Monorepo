package com.personalos.meditation.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.meditation.model.MeditationSessionEntity;
import com.personalos.meditation.repository.MeditationSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MeditationDataExporter implements ModuleDataExporter {

    private final MeditationSessionRepository sessionRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<MeditationSessionEntity> sessions = sessionRepository.findByUserIdOrderByStartedAtDesc(userId);
        List<List<String>> rows = sessions.stream()
                .map(s -> List.of(
                        s.getId().toString(),
                        s.getSessionDate().toString(),
                        s.getTimeOfDay().name(),
                        s.getStatus().name(),
                        s.getStartedAt().toString(),
                        s.getEndedAt() != null ? s.getEndedAt().toString() : "",
                        String.valueOf(s.getPlannedSeconds()),
                        String.valueOf(s.getActualSeconds()),
                        s.getNote() != null ? s.getNote() : ""
                ))
                .toList();

        return List.of(new ExportedCsvFile(
                "meditation_sessions.csv",
                CsvWriter.toCsv(
                        List.of("id", "date", "time_of_day", "status", "started_at", "ended_at", "planned_seconds", "actual_seconds", "note"),
                        rows
                )
        ));
    }
}
