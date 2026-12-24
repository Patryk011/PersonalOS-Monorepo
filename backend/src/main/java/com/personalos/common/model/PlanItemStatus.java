package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PlanItemStatus", description = "Execution state of a planned item (never punitive)", enumAsRef = true)
public enum PlanItemStatus {
    PLANNED,
    RUNNING,
    DONE,
    SKIPPED
}
