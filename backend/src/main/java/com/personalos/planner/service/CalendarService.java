package com.personalos.planner.service;

import com.personalos.common.model.PlanItemType;
import com.personalos.planner.dto.CalendarResponse;

import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;

public interface CalendarService {

    CalendarResponse getCalendar(UUID userId, LocalDate from, LocalDate to, Set<PlanItemType> types);
}
