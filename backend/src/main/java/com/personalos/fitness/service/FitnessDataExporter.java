package com.personalos.fitness.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.fitness.model.WorkoutEntity;
import com.personalos.fitness.model.WorkoutSetEntity;
import com.personalos.fitness.repository.WorkoutRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class FitnessDataExporter implements ModuleDataExporter {

    private final WorkoutRepository workoutRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<WorkoutEntity> workouts = workoutRepository.findWithSetsByUserIdOrderByWorkoutDateDescStartedAtDesc(userId);
        List<List<String>> workoutRows = new ArrayList<>(workouts.size());
        List<List<String>> setRows = new ArrayList<>();

        for (WorkoutEntity w : workouts) {
            workoutRows.add(List.of(
                    w.getId().toString(),
                    w.getWorkoutDate().toString(),
                    w.getTitle(),
                    w.getKind().name(),
                    w.getStatus().name(),
                    String.valueOf(w.getDurationSeconds()),
                    w.getDistanceMeters() != null ? w.getDistanceMeters().toString() : "",
                    w.getNote() != null ? w.getNote() : ""
            ));
            for (WorkoutSetEntity s : w.getSets()) {
                setRows.add(List.of(
                        s.getId().toString(),
                        w.getId().toString(),
                        w.getWorkoutDate().toString(),
                        s.getExerciseName(),
                        String.valueOf(s.getSetNumber()),
                        String.valueOf(s.getReps()),
                        s.getWeightKg() != null ? s.getWeightKg().toPlainString() : "",
                        String.valueOf(s.isBodyweight()),
                        String.valueOf(s.isCompleted())
                ));
            }
        }

        return List.of(
                new ExportedCsvFile(
                        "workouts.csv",
                        CsvWriter.toCsv(
                                List.of("id", "date", "title", "kind", "status", "duration_seconds", "distance_meters", "note"),
                                workoutRows
                        )
                ),
                new ExportedCsvFile(
                        "workout_sets.csv",
                        CsvWriter.toCsv(
                                List.of("id", "workout_id", "date", "exercise_name", "set_number", "reps", "weight_kg", "bodyweight", "completed"),
                                setRows
                        )
                )
        );
    }
}
