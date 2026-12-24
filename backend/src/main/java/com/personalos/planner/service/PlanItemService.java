package com.personalos.planner.service;

import com.personalos.common.model.PlanItemStatus;
import com.personalos.planner.dto.CreatePlanItemRequest;
import com.personalos.planner.dto.DailyPlanResponse;
import com.personalos.planner.dto.ImportPlanItemsRequest;
import com.personalos.planner.dto.ImportPlanItemsResponse;
import com.personalos.planner.dto.PlanItemResponse;
import com.personalos.planner.dto.UpdatePlanItemRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlanItemService {

    DailyPlanResponse getDailyPlan(UUID userId, LocalDate requestedDate);

    Optional<PlanItemResponse> findById(UUID userId, UUID itemId);

    List<PlanItemResponse> getPlanItemsForDate(UUID userId, LocalDate date);

    List<PlanItemResponse> getPlanItemsInRange(UUID userId, LocalDate from, LocalDate to);

    PlanItemResponse createPlanItem(UUID userId, CreatePlanItemRequest request);

    PlanItemResponse updatePlanItem(UUID userId, UUID itemId, UpdatePlanItemRequest request);

    void deletePlanItem(UUID userId, UUID itemId);

    ImportPlanItemsResponse importPlanItems(UUID userId, ImportPlanItemsRequest request);

    void syncExecutionProgress(UUID userId, UUID planItemId, PlanItemStatus status, Integer actualSeconds);
}
