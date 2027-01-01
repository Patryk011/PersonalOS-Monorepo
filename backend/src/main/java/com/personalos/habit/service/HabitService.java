package com.personalos.habit.service;

import com.personalos.habit.dto.HabitResponse;
import com.personalos.habit.dto.SaveHabitRequest;
import com.personalos.habit.dto.SetHabitDayRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface HabitService {

    List<HabitResponse> listHabits(UUID userId, LocalDate from, LocalDate to);

    HabitResponse createHabit(UUID userId, SaveHabitRequest request);

    HabitResponse updateHabit(UUID userId, UUID habitId, SaveHabitRequest request);

    void deleteHabit(UUID userId, UUID habitId);

    HabitResponse setHabitDay(UUID userId, UUID habitId, LocalDate date, SetHabitDayRequest request);

    HabitResponse clearHabitDay(UUID userId, UUID habitId, LocalDate date);

    List<String> listPendingHabitNamesForDate(UUID userId, LocalDate date);
}
