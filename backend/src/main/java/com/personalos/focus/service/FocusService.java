package com.personalos.focus.service;

import com.personalos.focus.dto.ActiveFocusSessionResponse;
import com.personalos.focus.dto.FinishFocusSessionRequest;
import com.personalos.focus.dto.FocusDayStatResponse;
import com.personalos.focus.dto.FocusDeloadWeekResponse;
import com.personalos.focus.dto.FocusHourStatResponse;
import com.personalos.focus.dto.FocusOverviewResponse;
import com.personalos.focus.dto.FocusProgressionResponse;
import com.personalos.focus.dto.FocusSessionResponse;
import com.personalos.focus.dto.FocusTargetRequest;
import com.personalos.focus.dto.FocusTargetResponse;
import com.personalos.focus.dto.LogManualFocusSessionRequest;
import com.personalos.focus.dto.ScheduleFocusDeloadWeekRequest;
import com.personalos.focus.dto.StartFocusSessionRequest;
import com.personalos.focus.dto.UpdateFocusSessionRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface FocusService {

    FocusOverviewResponse getOverview(UUID userId, LocalDate requestedDate);

    ActiveFocusSessionResponse getActiveSession(UUID userId);

    FocusSessionResponse startSession(UUID userId, StartFocusSessionRequest request);

    FocusSessionResponse pauseSession(UUID userId, UUID sessionId);

    FocusSessionResponse resumeSession(UUID userId, UUID sessionId);

    FocusSessionResponse finishSession(UUID userId, UUID sessionId, FinishFocusSessionRequest request);

    FocusSessionResponse cancelSession(UUID userId, UUID sessionId);

    FocusSessionResponse logManualSession(UUID userId, LogManualFocusSessionRequest request);

    List<FocusSessionResponse> listSessions(UUID userId, LocalDate from, LocalDate to);

    FocusSessionResponse updateSession(UUID userId, UUID sessionId, UpdateFocusSessionRequest request);

    void deleteSession(UUID userId, UUID sessionId);

    FocusTargetResponse getTargets(UUID userId, LocalDate requestedDate);

    FocusTargetResponse saveTargets(UUID userId, FocusTargetRequest request);

    List<FocusDayStatResponse> getDailyStats(UUID userId, LocalDate from, LocalDate to);

    List<FocusHourStatResponse> getHourlyStats(UUID userId, LocalDate from, LocalDate to);

    FocusProgressionResponse getProgression(UUID userId);

    FocusTargetResponse acceptProgressionSuggestion(UUID userId, UUID suggestionId);

    void dismissProgressionSuggestion(UUID userId, UUID suggestionId);

    FocusDeloadWeekResponse scheduleDeloadWeek(UUID userId, ScheduleFocusDeloadWeekRequest request);
}
