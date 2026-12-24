package com.personalos.planner.service;

import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.exception.ValidationFieldError;
import com.personalos.common.model.TaskStatus;
import com.personalos.planner.dto.CreateTaskRequest;
import com.personalos.planner.dto.TaskResponse;
import com.personalos.planner.dto.UpdateTaskRequest;
import com.personalos.planner.model.TaskEntity;
import com.personalos.planner.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TaskServiceImpl implements TaskService {

    private static final int MAX_DAILY_PRIORITIES = 3;

    private final TaskRepository taskRepository;
    private final Clock clock;

    @Override
    public List<TaskResponse> listTasks(
            UUID userId,
            TaskStatus status,
            LocalDate priorityDate,
            boolean unscheduledOnly
    ) {
        List<TaskEntity> entities;
        if (priorityDate != null) {
            entities = taskRepository.findByUserIdAndPriorityDateOrderByPriorityRankAscCreatedAtAsc(userId, priorityDate);
        } else if (unscheduledOnly) {
            entities = taskRepository.findUnscheduledByUserId(userId);
        } else if (status != null) {
            entities = taskRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status);
        } else {
            entities = taskRepository.findByUserIdOrderByCreatedAtDesc(userId);
        }
        return entities.stream().map(this::toResponse).toList();
    }

    @Override
    public Optional<TaskResponse> findById(UUID userId, UUID taskId) {
        return taskRepository.findByIdAndUserId(taskId, userId).map(this::toResponse);
    }

    @Override
    public List<TaskResponse> getPrioritiesForDate(UUID userId, LocalDate date) {
        return taskRepository.findByUserIdAndPriorityDateOrderByPriorityRankAscCreatedAtAsc(userId, date)
                .stream()
                .limit(MAX_DAILY_PRIORITIES)
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public TaskResponse createTask(UUID userId, CreateTaskRequest request) {
        Instant now = clock.instant();
        TaskEntity entity = new TaskEntity(UUID.randomUUID(), userId, request.title().trim(), now);
        entity.setNotes(trimToNull(request.notes()));
        entity.setEstimatedSeconds(request.estimatedSeconds());

        if (request.priorityDate() != null) {
            long existingCount = taskRepository.countByUserIdAndPriorityDate(userId, request.priorityDate());
            if (existingCount >= MAX_DAILY_PRIORITIES) {
                throw new ConflictException(
                        "PRIORITY_LIMIT_REACHED",
                        "You can choose at most three top priorities per day"
                );
            }
            entity.setPriorityDate(request.priorityDate());
            int rank = request.priorityRank() != null ? request.priorityRank() : (int) existingCount + 1;
            entity.setPriorityRank((short) Math.min(rank, MAX_DAILY_PRIORITIES));
        }

        TaskEntity saved = taskRepository.save(entity);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public TaskResponse updateTask(UUID userId, UUID taskId, UpdateTaskRequest request) {
        TaskEntity entity = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Task not found"));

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
        if (request.notes() != null) {
            entity.setNotes(trimToNull(request.notes()));
        }
        if (request.estimatedSeconds() != null) {
            entity.setEstimatedSeconds(request.estimatedSeconds());
        }
        if (request.status() != null) {
            entity.setStatus(request.status());
        }

        if (Boolean.TRUE.equals(request.clearPriority())) {
            entity.setPriorityDate(null);
            entity.setPriorityRank(null);
        } else if (request.priorityDate() != null) {
            long others = taskRepository.countByUserIdAndPriorityDateAndIdNot(userId, request.priorityDate(), taskId);
            if (others >= MAX_DAILY_PRIORITIES) {
                throw new ConflictException(
                        "PRIORITY_LIMIT_REACHED",
                        "You can choose at most three top priorities per day"
                );
            }
            entity.setPriorityDate(request.priorityDate());
            int rank = request.priorityRank() != null ? request.priorityRank() : (int) others + 1;
            entity.setPriorityRank((short) Math.min(rank, MAX_DAILY_PRIORITIES));
        } else if (request.priorityRank() != null && entity.getPriorityDate() != null) {
            entity.setPriorityRank(request.priorityRank().shortValue());
        }

        entity.setUpdatedAt(clock.instant());
        return toResponse(taskRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteTask(UUID userId, UUID taskId) {
        TaskEntity entity = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Task not found"));
        taskRepository.delete(entity);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private TaskResponse toResponse(TaskEntity entity) {
        return new TaskResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getNotes(),
                entity.getEstimatedSeconds(),
                entity.getStatus(),
                entity.getPriorityDate(),
                entity.getPriorityRank() != null ? entity.getPriorityRank().intValue() : null,
                entity.getCreatedAt()
        );
    }
}
