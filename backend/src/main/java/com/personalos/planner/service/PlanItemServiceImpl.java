package com.personalos.planner.service;

import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.common.model.PlanItemStatus;
import com.personalos.planner.dto.CreatePlanItemRequest;
import com.personalos.planner.dto.DailyPlanResponse;
import com.personalos.planner.dto.ImportPlanItemDto;
import com.personalos.planner.dto.ImportPlanItemsRequest;
import com.personalos.planner.dto.ImportPlanItemsResponse;
import com.personalos.planner.dto.PlanItemResponse;
import com.personalos.planner.dto.PlanOverlapResponse;
import com.personalos.planner.dto.UpdatePlanItemRequest;
import com.personalos.planner.model.PlanItemEntity;
import com.personalos.planner.repository.PlanItemRepository;
import com.personalos.planner.repository.TaskRepository;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PlanItemServiceImpl implements PlanItemService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
    private static final int SECONDS_PER_DAY = 86_400;
    private static final long MAX_IMPORT_RANGE_DAYS = 366;

    private final PlanItemRepository planItemRepository;
    private final TaskRepository taskRepository;
    private final AccountService accountService;
    private final Clock clock;

    @Override
    public DailyPlanResponse getDailyPlan(UUID userId, LocalDate requestedDate) {
        LocalDate effectiveDate = requestedDate != null ? requestedDate : resolveUserToday(userId);
        List<PlanItemEntity> entities = planItemRepository.findByUserIdAndPlanDateOrderByStartTimeAscCreatedAtAsc(
                userId,
                effectiveDate
        );
        List<PlanItemResponse> items = entities.stream().map(this::toResponse).toList();
        List<PlanOverlapResponse> overlaps = detectOverlaps(entities);
        return new DailyPlanResponse(effectiveDate, items, overlaps);
    }

    @Override
    public Optional<PlanItemResponse> findById(UUID userId, UUID itemId) {
        return planItemRepository.findByIdAndUserId(itemId, userId).map(this::toResponse);
    }

    @Override
    public List<PlanItemResponse> getPlanItemsForDate(UUID userId, LocalDate date) {
        return planItemRepository.findByUserIdAndPlanDateOrderByStartTimeAscCreatedAtAsc(userId, date)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public List<PlanItemResponse> getPlanItemsInRange(UUID userId, LocalDate from, LocalDate to) {
        return planItemRepository.findByUserIdAndPlanDateBetweenOrderByPlanDateAscStartTimeAsc(userId, from, to)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public PlanItemResponse createPlanItem(UUID userId, CreatePlanItemRequest request) {
        if (request.taskId() != null && !taskRepository.existsByIdAndUserId(request.taskId(), userId)) {
            throw new ResourceNotFoundException("TASK_NOT_FOUND", "Linked task not found");
        }

        PlanItemEntity entity = new PlanItemEntity(
                UUID.randomUUID(),
                userId,
                request.title().trim(),
                request.type(),
                request.date(),
                request.startTime(),
                request.durationSeconds(),
                clock.instant()
        );
        entity.setTaskId(request.taskId());
        entity.setDetail(trimToNull(request.detail()));

        return toResponse(planItemRepository.save(entity));
    }

    @Override
    @Transactional
    public PlanItemResponse updatePlanItem(UUID userId, UUID itemId, UpdatePlanItemRequest request) {
        PlanItemEntity entity = planItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Plan item not found"));

        if (request.title() != null) {
            String trimmed = request.title().trim();
            if (trimmed.isEmpty()) {
                throw new InvalidRequestException(
                        "VALIDATION_ERROR",
                        "One or more fields failed validation",
                        List.of(new ValidationFieldError("title", "NOT_BLANK", "Title cannot be blank"))
                );
            }
            entity.setTitle(trimmed);
        }
        if (request.type() != null) {
            entity.setType(request.type());
        }
        if (request.date() != null) {
            entity.setPlanDate(request.date());
        }
        if (request.startTime() != null) {
            entity.setStartTime(request.startTime());
        }
        if (request.durationSeconds() != null) {
            entity.setDurationSeconds(request.durationSeconds());
        }
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        if (request.actualSeconds() != null) {
            entity.setActualSeconds(request.actualSeconds());
        }
        if (request.taskId() != null) {
            if (!taskRepository.existsByIdAndUserId(request.taskId(), userId)) {
                throw new ResourceNotFoundException("TASK_NOT_FOUND", "Linked task not found");
            }
            entity.setTaskId(request.taskId());
        }
        if (request.detail() != null) {
            entity.setDetail(trimToNull(request.detail()));
        }

        entity.setUpdatedAt(clock.instant());
        return toResponse(planItemRepository.save(entity));
    }

    @Override
    @Transactional
    public void deletePlanItem(UUID userId, UUID itemId) {
        PlanItemEntity entity = planItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("PLAN_ITEM_NOT_FOUND", "Plan item not found"));
        planItemRepository.delete(entity);
    }

    @Override
    @Transactional
    public ImportPlanItemsResponse importPlanItems(UUID userId, ImportPlanItemsRequest request) {
        LocalDate from = request.from();
        LocalDate to = request.to();
        if (to.isBefore(from)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        long spanDays = ChronoUnit.DAYS.between(from, to) + 1;
        if (spanDays > MAX_IMPORT_RANGE_DAYS) {
            throw new InvalidRequestException(
                    "DATE_RANGE_TOO_LARGE",
                    "Import range cannot exceed " + MAX_IMPORT_RANGE_DAYS + " days"
            );
        }

        List<ValidationFieldError> outOfRangeErrors = new ArrayList<>();
        List<ImportPlanItemDto> items = request.items();
        for (int i = 0; i < items.size(); i++) {
            LocalDate itemDate = items.get(i).date();
            if (itemDate.isBefore(from) || itemDate.isAfter(to)) {
                outOfRangeErrors.add(new ValidationFieldError(
                        "items[" + i + "].date",
                        "DATE_OUT_OF_RANGE",
                        "Item date " + itemDate + " must be between " + from + " and " + to
                ));
            }
        }
        if (!outOfRangeErrors.isEmpty()) {
            throw new InvalidRequestException(
                    "ITEM_DATE_OUT_OF_RANGE",
                    "One or more imported items fall outside the requested date range",
                    outOfRangeErrors
            );
        }

        int replacedCount = 0;
        if (Boolean.TRUE.equals(request.replaceExisting())) {
            replacedCount = (int) planItemRepository.deleteByUserIdAndPlanDateBetweenAndStatusIn(
                    userId,
                    from,
                    to,
                    List.of(PlanItemStatus.PLANNED, PlanItemStatus.SKIPPED)
            );
        }

        Instant now = clock.instant();
        List<PlanItemEntity> toSave = new ArrayList<>(items.size());
        for (ImportPlanItemDto dto : items) {
            PlanItemEntity entity = new PlanItemEntity(
                    UUID.randomUUID(),
                    userId,
                    dto.title().trim(),
                    dto.type(),
                    dto.date(),
                    dto.startTime(),
                    dto.durationSeconds(),
                    now
            );
            entity.setDetail(trimToNull(dto.detail()));
            toSave.add(entity);
        }
        planItemRepository.saveAll(toSave);

        return new ImportPlanItemsResponse(toSave.size(), replacedCount);
    }

    @Override
    @Transactional
    public void syncExecutionProgress(UUID userId, UUID planItemId, PlanItemStatus status, Integer actualSeconds) {
        planItemRepository.findByIdAndUserId(planItemId, userId).ifPresent(entity -> {
            entity.setStatus(status);
            entity.setActualSeconds(actualSeconds);
            entity.setUpdatedAt(clock.instant());
            planItemRepository.save(entity);
        });
    }

    private LocalDate resolveUserToday(UUID userId) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        return clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
    }

    private List<PlanOverlapResponse> detectOverlaps(List<PlanItemEntity> orderedItems) {
        List<PlanItemEntity> active = orderedItems.stream()
                .filter(item -> item.getStatus() != PlanItemStatus.SKIPPED)
                .toList();

        List<PlanOverlapResponse> overlaps = new ArrayList<>();
        for (int i = 0; i < active.size(); i++) {
            PlanItemEntity first = active.get(i);
            int firstStart = toSecondsOfDay(first.getStartTime());
            int firstEnd = firstStart + first.getDurationSeconds();

            for (int j = i + 1; j < active.size(); j++) {
                PlanItemEntity second = active.get(j);
                int secondStart = toSecondsOfDay(second.getStartTime());
                if (secondStart >= firstEnd) {
                    break;
                }
                int secondEnd = secondStart + second.getDurationSeconds();
                int overlapSeconds = Math.min(firstEnd, secondEnd) - secondStart;
                if (overlapSeconds > 0) {
                    overlaps.add(new PlanOverlapResponse(first.getId(), second.getId(), overlapSeconds));
                }
            }
        }
        return overlaps;
    }

    private int toSecondsOfDay(String hhmm) {
        return LocalTime.parse(hhmm, HH_MM).toSecondOfDay();
    }

    private String computeEndTime(String startTime, int durationSeconds) {
        int endSec = (toSecondsOfDay(startTime) + durationSeconds) % SECONDS_PER_DAY;
        return LocalTime.ofSecondOfDay(endSec).format(HH_MM);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private PlanItemResponse toResponse(PlanItemEntity entity) {
        return new PlanItemResponse(
                entity.getId(),
                entity.getTaskId(),
                entity.getTitle(),
                entity.getType(),
                entity.getPlanDate(),
                entity.getStartTime(),
                computeEndTime(entity.getStartTime(), entity.getDurationSeconds()),
                entity.getDurationSeconds(),
                entity.getStatus(),
                entity.getActualSeconds(),
                entity.getDetail()
        );
    }
}
