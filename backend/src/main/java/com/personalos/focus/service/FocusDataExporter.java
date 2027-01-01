package com.personalos.focus.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.focus.model.FocusSessionEntity;
import com.personalos.focus.model.FocusSessionStatus;
import com.personalos.focus.repository.FocusSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class FocusDataExporter implements ModuleDataExporter {

    private final FocusSessionRepository sessionRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<FocusSessionEntity> sessions = sessionRepository.findByUserIdOrderByStartedAtDesc(userId);
        List<List<String>> rows = sessions.stream()
                .filter(s -> s.getStatus() != FocusSessionStatus.CANCELLED)
                .map(s -> List.of(
                        s.getId().toString(),
                        s.getSessionDate().toString(),
                        s.getKind().name(),
                        s.getStatus().name(),
                        s.getStartedAt().toString(),
                        s.getEndedAt() != null ? s.getEndedAt().toString() : "",
                        String.valueOf(s.getPlannedSeconds()),
                        String.valueOf(s.getActualSeconds()),
                        String.valueOf(s.getPausedSeconds()),
                        s.getTaskId() != null ? s.getTaskId().toString() : "",
                        s.getNote() != null ? s.getNote() : ""
                ))
                .toList();

        return List.of(new ExportedCsvFile(
                "focus_sessions.csv",
                CsvWriter.toCsv(
                        List.of("id", "date", "kind", "status", "started_at", "ended_at", "planned_seconds", "actual_seconds", "paused_seconds", "task_id", "note"),
                        rows
                )
        ));
    }
}
