package com.personalos.planner.service;

import com.personalos.common.model.TaskStatus;
import com.personalos.planner.dto.CreateTaskRequest;
import com.personalos.planner.dto.TaskResponse;
import com.personalos.planner.dto.UpdateTaskRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskService {

    List<TaskResponse> listTasks(UUID userId, TaskStatus status, LocalDate priorityDate, boolean unscheduledOnly);

    Optional<TaskResponse> findById(UUID userId, UUID taskId);

    List<TaskResponse> getPrioritiesForDate(UUID userId, LocalDate date);

    TaskResponse createTask(UUID userId, CreateTaskRequest request);

    TaskResponse updateTask(UUID userId, UUID taskId, UpdateTaskRequest request);

    void deleteTask(UUID userId, UUID taskId);
}
