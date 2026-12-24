package com.personalos.planner.service;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.dashboard.dto.DashboardPriorityItem;
import com.personalos.dashboard.dto.DashboardTimelineItem;
import com.personalos.dashboard.dto.DashboardUpcomingItem;
import com.personalos.dashboard.port.PlannerDashboardPort;
import com.personalos.planner.dto.PlanItemResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class PlannerDashboardAdapter implements PlannerDashboardPort {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
    private static final int MAX_UPCOMING_ITEMS = 3;

    private final PlanItemService planItemService;
    private final TaskService taskService;

    @Override
    public List<DashboardTimelineItem> getTimeline(UUID userId, LocalDate date) {
        return planItemService.getPlanItemsForDate(userId, date).stream()
                .map(item -> new DashboardTimelineItem(
                        item.id(),
                        item.title(),
                        item.type(),
                        item.status(),
                        item.startTime(),
                        item.endTime(),
                        item.durationSeconds(),
                        item.actualSeconds(),
                        item.detail()
                ))
                .toList();
    }

    @Override
    public List<DashboardPriorityItem> getPriorities(UUID userId, LocalDate date) {
        return taskService.getPrioritiesForDate(userId, date).stream()
                .map(task -> new DashboardPriorityItem(task.id(), task.title(), task.status()))
                .toList();
    }

    @Override
    public List<DashboardUpcomingItem> getUpcoming(UUID userId, LocalDate date, LocalTime currentLocalTime) {
        return planItemService.getPlanItemsForDate(userId, date).stream()
                .filter(item -> item.status() == PlanItemStatus.PLANNED)
                .filter(item -> !LocalTime.parse(item.startTime(), HH_MM).isBefore(currentLocalTime))
                .limit(MAX_UPCOMING_ITEMS)
                .map(this::toUpcoming)
                .toList();
    }

    private DashboardUpcomingItem toUpcoming(PlanItemResponse item) {
        return new DashboardUpcomingItem(
                item.id(),
                item.title(),
                item.type(),
                item.startTime(),
                item.durationSeconds()
        );
    }
}
