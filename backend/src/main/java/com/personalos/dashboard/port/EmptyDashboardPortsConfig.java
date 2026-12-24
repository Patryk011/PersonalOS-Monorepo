package com.personalos.dashboard.port;

import com.personalos.dashboard.dto.DashboardFitnessSummary;
import com.personalos.dashboard.dto.DashboardFocusSummary;
import com.personalos.dashboard.dto.DashboardMeditationSummary;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Configuration(proxyBeanMethods = false)
public class EmptyDashboardPortsConfig {

    @Bean
    @ConditionalOnMissingBean(PlannerDashboardPort.class)
    public PlannerDashboardPort emptyPlannerDashboardPort() {
        return new PlannerDashboardPort() {
            @Override
            public List<com.personalos.dashboard.dto.DashboardTimelineItem> getTimeline(UUID userId, LocalDate date) {
                return List.of();
            }

            @Override
            public List<com.personalos.dashboard.dto.DashboardPriorityItem> getPriorities(UUID userId, LocalDate date) {
                return List.of();
            }

            @Override
            public List<com.personalos.dashboard.dto.DashboardUpcomingItem> getUpcoming(
                    UUID userId,
                    LocalDate date,
                    LocalTime currentLocalTime
            ) {
                return List.of();
            }
        };
    }

    @Bean
    @ConditionalOnMissingBean(FocusDashboardPort.class)
    public FocusDashboardPort emptyFocusDashboardPort() {
        return new FocusDashboardPort() {
            @Override
            public Optional<com.personalos.dashboard.dto.DashboardActiveSession> getActiveSession(
                    UUID userId,
                    Instant serverTime
            ) {
                return Optional.empty();
            }

            @Override
            public DashboardFocusSummary getSummary(UUID userId, LocalDate date, Instant serverTime) {
                return DashboardFocusSummary.empty();
            }
        };
    }

    @Bean
    @ConditionalOnMissingBean(MeditationDashboardPort.class)
    public MeditationDashboardPort emptyMeditationDashboardPort() {
        return (userId, date) -> DashboardMeditationSummary.empty();
    }

    @Bean
    @ConditionalOnMissingBean(FitnessDashboardPort.class)
    public FitnessDashboardPort emptyFitnessDashboardPort() {
        return (userId, date) -> DashboardFitnessSummary.empty();
    }

    @Bean
    @ConditionalOnMissingBean(FinanceDashboardPort.class)
    public FinanceDashboardPort emptyFinanceDashboardPort() {
        return (userId, date) -> Optional.empty();
    }
}
