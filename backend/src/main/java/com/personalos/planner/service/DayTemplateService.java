package com.personalos.planner.service;

import com.personalos.planner.dto.ApplyDayTemplateRequest;
import com.personalos.planner.dto.DailyPlanResponse;
import com.personalos.planner.dto.DayTemplateResponse;
import com.personalos.planner.dto.SaveDayTemplateRequest;

import java.util.List;
import java.util.UUID;

public interface DayTemplateService {

    List<DayTemplateResponse> listTemplates(UUID userId);

    DayTemplateResponse createTemplate(UUID userId, SaveDayTemplateRequest request);

    DayTemplateResponse replaceTemplate(UUID userId, UUID templateId, SaveDayTemplateRequest request);

    void deleteTemplate(UUID userId, UUID templateId);

    DailyPlanResponse applyTemplate(UUID userId, UUID templateId, ApplyDayTemplateRequest request);
}
