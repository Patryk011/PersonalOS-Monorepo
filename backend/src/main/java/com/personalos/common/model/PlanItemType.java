package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PlanItemType", description = "Category of an item on the daily timeline", enumAsRef = true)
public enum PlanItemType {
    TASK,
    FOCUS,
    MEDITATION,
    WORKOUT,
    BREAK,
    EVENT
}
