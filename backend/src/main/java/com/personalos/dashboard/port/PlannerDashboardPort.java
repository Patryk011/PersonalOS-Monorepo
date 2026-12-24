package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardPriorityItem;
import com.personalos.dashboard.dto.DashboardTimelineItem;
import com.personalos.dashboard.dto.DashboardUpcomingItem;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public interface PlannerDashboardPort {

    List<DashboardTimelineItem> getTimeline(UUID userId, LocalDate date);

    List<DashboardPriorityItem> getPriorities(UUID userId, LocalDate date);

    List<DashboardUpcomingItem> getUpcoming(UUID userId, LocalDate date, LocalTime currentLocalTime);
}
