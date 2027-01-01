package com.personalos.habit.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.habit.model.HabitDayEntryEntity;
import com.personalos.habit.model.HabitEntity;
import com.personalos.habit.model.HabitScheduleEntity;
import com.personalos.habit.repository.HabitDayEntryRepository;
import com.personalos.habit.repository.HabitRepository;
import com.personalos.habit.repository.HabitScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class HabitDataExporter implements ModuleDataExporter {

    private final HabitRepository habitRepository;
    private final HabitScheduleRepository scheduleRepository;
    private final HabitDayEntryRepository dayEntryRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        List<HabitEntity> habits = habitRepository.findByUserIdOrderByCreatedAtAscIdAsc(userId);
        List<List<String>> habitRows = new ArrayList<>(habits.size());
        List<List<String>> dayRows = new ArrayList<>();

        if (!habits.isEmpty()) {
            List<UUID> habitIds = habits.stream().map(HabitEntity::getId).toList();
            Map<UUID, HabitScheduleEntity> latestScheduleByHabit = new HashMap<>();
            for (HabitScheduleEntity schedule : scheduleRepository.findByHabitIdInOrderByEffectiveFromAsc(habitIds)) {
                latestScheduleByHabit.put(schedule.getHabitId(), schedule);
            }

            for (HabitEntity habit : habits) {
                HabitScheduleEntity latest = latestScheduleByHabit.get(habit.getId());
                String scheduledDays = latest != null
                        ? latest.toScheduledDaysList().stream().map(String::valueOf).collect(Collectors.joining(","))
                        : "";
                habitRows.add(List.of(
                        habit.getId().toString(),
                        habit.getName(),
                        habit.getSource().name(),
                        scheduledDays,
                        habit.getStartDate().toString(),
                        habit.getCreatedAt().toString()
                ));
            }

            Map<UUID, List<HabitDayEntryEntity>> entriesByHabit = new HashMap<>();
            for (HabitDayEntryEntity entry : dayEntryRepository.findByHabitIdInOrderByEntryDateAsc(habitIds)) {
                entriesByHabit.computeIfAbsent(entry.getHabitId(), ignored -> new ArrayList<>()).add(entry);
            }
            for (HabitEntity habit : habits) {
                for (HabitDayEntryEntity entry : entriesByHabit.getOrDefault(habit.getId(), List.of())) {
                    dayRows.add(List.of(
                            entry.getHabitId().toString(),
                            entry.getEntryDate().toString(),
                            entry.getStatus().name(),
                            entry.getUpdatedAt().toString()
                    ));
                }
            }
        }

        return List.of(
                new ExportedCsvFile(
                        "habits.csv",
                        CsvWriter.toCsv(
                                List.of("id", "name", "source", "scheduled_days", "start_date", "created_at"),
                                habitRows
                        )
                ),
                new ExportedCsvFile(
                        "habit_days.csv",
                        CsvWriter.toCsv(
                                List.of("habit_id", "date", "status", "updated_at"),
                                dayRows
                        )
                )
        );
    }
}
