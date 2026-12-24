package com.personalos.review.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.review.model.WeeklyReviewEntity;
import com.personalos.review.repository.WeeklyReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class WeeklyReviewDataExporter implements ModuleDataExporter {

    private final WeeklyReviewRepository reviewRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<WeeklyReviewEntity> reviews = reviewRepository.findByUserIdOrderByWeekStartDateDesc(userId);
        List<List<String>> rows = reviews.stream()
                .map(r -> List.of(
                        r.getId().toString(),
                        r.getWeekStartDate().toString(),
                        r.getWins() != null ? r.getWins() : "",
                        r.getDifficulties() != null ? r.getDifficulties() : "",
                        r.getLessons() != null ? r.getLessons() : "",
                        r.getPriority1() != null ? r.getPriority1() : "",
                        r.getPriority2() != null ? r.getPriority2() : "",
                        r.getPriority3() != null ? r.getPriority3() : "",
                        r.getCompletedAt() != null ? r.getCompletedAt().toString() : ""
                ))
                .toList();

        return List.of(new ExportedCsvFile(
                "weekly_reviews.csv",
                CsvWriter.toCsv(
                        List.of("id", "week_start", "wins", "difficulties", "lessons", "priority_1", "priority_2", "priority_3", "completed_at"),
                        rows
                )
        ));
    }
}
