package com.personalos.planner.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.planner.model.PlanItemEntity;
import com.personalos.planner.model.TaskEntity;
import com.personalos.planner.repository.PlanItemRepository;
import com.personalos.planner.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class PlannerDataExporter implements ModuleDataExporter {

    private final TaskRepository taskRepository;
    private final PlanItemRepository planItemRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<TaskEntity> tasks = taskRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<List<String>> taskRows = tasks.stream()
                .map(t -> List.of(
                        t.getId().toString(),
                        t.getTitle(),
                        t.getStatus().name(),
                        t.getEstimatedSeconds() != null ? t.getEstimatedSeconds().toString() : "",
                        t.getPriorityDate() != null ? t.getPriorityDate().toString() : "",
                        t.getPriorityRank() != null ? t.getPriorityRank().toString() : "",
                        t.getNotes() != null ? t.getNotes() : "",
                        t.getCreatedAt().toString()
                ))
                .toList();

        List<PlanItemEntity> items = planItemRepository.findByUserIdOrderByPlanDateDescStartTimeAsc(userId);
        List<List<String>> itemRows = items.stream()
                .map(p -> List.of(
                        p.getId().toString(),
                        p.getPlanDate().toString(),
                        p.getStartTime(),
                        String.valueOf(p.getDurationSeconds()),
                        p.getType().name(),
                        p.getStatus().name(),
                        p.getTitle(),
                        p.getActualSeconds() != null ? p.getActualSeconds().toString() : "",
                        p.getDetail() != null ? p.getDetail() : ""
                ))
                .toList();

        return List.of(
                new ExportedCsvFile(
                        "tasks.csv",
                        CsvWriter.toCsv(
                                List.of("id", "title", "status", "estimated_seconds", "priority_date", "priority_rank", "notes", "created_at"),
                                taskRows
                        )
                ),
                new ExportedCsvFile(
                        "plan_items.csv",
                        CsvWriter.toCsv(
                                List.of("id", "date", "start_time", "duration_seconds", "type", "status", "title", "actual_seconds", "detail"),
                                itemRows
                        )
                )
        );
    }
}
