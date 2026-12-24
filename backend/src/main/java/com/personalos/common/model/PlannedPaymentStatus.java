package com.personalos.common.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PlannedPaymentStatus", description = "Confirmation status of a planned payment", enumAsRef = true)
public enum PlannedPaymentStatus {
    PLANNED,
    CONFIRMED,
    SKIPPED
}
