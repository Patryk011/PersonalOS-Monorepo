package com.personalos.meditation.service;

import com.personalos.dashboard.dto.DashboardMeditationSummary;
import com.personalos.meditation.dto.FinishMeditationSessionRequest;
import com.personalos.meditation.dto.LogMeditationEntryRequest;
import com.personalos.meditation.dto.MeditationOverviewResponse;
import com.personalos.meditation.dto.MeditationSessionResponse;
import com.personalos.meditation.dto.StartMeditationSessionRequest;
import com.personalos.meditation.dto.UpdateMeditationSessionRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MeditationService {

    MeditationOverviewResponse getOverview(UUID userId, LocalDate requestedDate);

    DashboardMeditationSummary getDailySummary(UUID userId, LocalDate date);

    Optional<MeditationSessionResponse> getActiveSession(UUID userId);

    MeditationSessionResponse startSession(UUID userId, StartMeditationSessionRequest request);

    MeditationSessionResponse pauseSession(UUID userId, UUID sessionId);

    MeditationSessionResponse resumeSession(UUID userId, UUID sessionId);

    MeditationSessionResponse finishSession(UUID userId, UUID sessionId, FinishMeditationSessionRequest request);

    MeditationSessionResponse cancelSession(UUID userId, UUID sessionId);

    MeditationSessionResponse logEntry(UUID userId, LogMeditationEntryRequest request);

    List<MeditationSessionResponse> listSessions(UUID userId, LocalDate from, LocalDate to);

    MeditationSessionResponse updateSession(UUID userId, UUID sessionId, UpdateMeditationSessionRequest request);

    void deleteSession(UUID userId, UUID sessionId);
}
