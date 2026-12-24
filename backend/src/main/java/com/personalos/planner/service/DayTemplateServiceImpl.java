package com.personalos.planner.service;

import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.model.PlanItemStatus;
import com.personalos.planner.dto.ApplyDayTemplateRequest;
import com.personalos.planner.dto.DailyPlanResponse;
import com.personalos.planner.dto.DayTemplateItemDto;
import com.personalos.planner.dto.DayTemplateResponse;
import com.personalos.planner.dto.SaveDayTemplateRequest;
import com.personalos.planner.model.DayTemplateEntity;
import com.personalos.planner.model.DayTemplateItemEntity;
import com.personalos.planner.model.PlanItemEntity;
import com.personalos.planner.repository.DayTemplateRepository;
import com.personalos.planner.repository.PlanItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DayTemplateServiceImpl implements DayTemplateService {

    private final DayTemplateRepository dayTemplateRepository;
    private final PlanItemRepository planItemRepository;
    private final PlanItemService planItemService;
    private final Clock clock;

    @Override
    public List<DayTemplateResponse> listTemplates(UUID userId) {
        return dayTemplateRepository.findWithItemsByUserIdOrderByDefaultTemplateDescNameAsc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public DayTemplateResponse createTemplate(UUID userId, SaveDayTemplateRequest request) {
        Instant now = clock.instant();
        if (request.defaultTemplate()) {
            dayTemplateRepository.clearDefaultForUser(userId);
        }

        DayTemplateEntity entity = new DayTemplateEntity(
                UUID.randomUUID(),
                userId,
                request.name().trim(),
                request.defaultTemplate(),
                now
        );
        entity.replaceItems(buildItems(request.items()));
        return toResponse(dayTemplateRepository.save(entity));
    }

    @Override
    @Transactional
    public DayTemplateResponse replaceTemplate(UUID userId, UUID templateId, SaveDayTemplateRequest request) {
        DayTemplateEntity entity = dayTemplateRepository.findWithItemsByIdAndUserId(templateId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("DAY_TEMPLATE_NOT_FOUND", "Day template not found"));

        if (request.defaultTemplate() && !entity.isDefaultTemplate()) {
            dayTemplateRepository.clearDefaultForUser(userId);
        }

        entity.setName(request.name().trim());
        entity.setDefaultTemplate(request.defaultTemplate());
        entity.replaceItems(buildItems(request.items()));
        entity.setUpdatedAt(clock.instant());
        return toResponse(dayTemplateRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteTemplate(UUID userId, UUID templateId) {
        DayTemplateEntity entity = dayTemplateRepository.findWithItemsByIdAndUserId(templateId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("DAY_TEMPLATE_NOT_FOUND", "Day template not found"));
        dayTemplateRepository.delete(entity);
    }

    @Override
    @Transactional
    public DailyPlanResponse applyTemplate(UUID userId, UUID templateId, ApplyDayTemplateRequest request) {
        DayTemplateEntity template = dayTemplateRepository.findWithItemsByIdAndUserId(templateId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("DAY_TEMPLATE_NOT_FOUND", "Day template not found"));

        if (request.replaceExisting()) {
            planItemRepository.deleteByUserIdAndPlanDateAndStatusIn(
                    userId,
                    request.date(),
                    List.of(PlanItemStatus.PLANNED, PlanItemStatus.SKIPPED)
            );
        }

        Instant now = clock.instant();
        List<PlanItemEntity> generated = new ArrayList<>();
        for (DayTemplateItemEntity item : template.getItems()) {
            PlanItemEntity planItem = new PlanItemEntity(
                    UUID.randomUUID(),
                    userId,
                    item.getTitle(),
                    item.getType(),
                    request.date(),
                    item.getStartTime(),
                    item.getDurationSeconds(),
                    now
            );
            planItem.setDetail(item.getDetail());
            generated.add(planItem);
        }
        planItemRepository.saveAll(generated);

        return planItemService.getDailyPlan(userId, request.date());
    }

    private List<DayTemplateItemEntity> buildItems(List<DayTemplateItemDto> items) {
        List<DayTemplateItemDto> sorted = items.stream()
                .sorted(Comparator.comparing(DayTemplateItemDto::startTime))
                .toList();
        List<DayTemplateItemEntity> entities = new ArrayList<>(sorted.size());
        for (int i = 0; i < sorted.size(); i++) {
            DayTemplateItemDto dto = sorted.get(i);
            String detail = dto.detail() != null && !dto.detail().isBlank() ? dto.detail().trim() : null;
            entities.add(new DayTemplateItemEntity(
                    UUID.randomUUID(),
                    dto.title().trim(),
                    dto.type(),
                    dto.startTime(),
                    dto.durationSeconds(),
                    detail,
                    i
            ));
        }
        return entities;
    }

    private DayTemplateResponse toResponse(DayTemplateEntity entity) {
        List<DayTemplateItemDto> items = entity.getItems().stream()
                .map(i -> new DayTemplateItemDto(
                        i.getTitle(),
                        i.getType(),
                        i.getStartTime(),
                        i.getDurationSeconds(),
                        i.getDetail()
                ))
                .toList();
        return new DayTemplateResponse(entity.getId(), entity.getName(), entity.isDefaultTemplate(), items);
    }
}
