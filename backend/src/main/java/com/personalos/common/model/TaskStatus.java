package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "TaskStatus", description = "Lifecycle state of a task or daily priority", enumAsRef = true)
public enum TaskStatus {
    OPEN,
    IN_PROGRESS,
    DONE,
    SKIPPED
}
