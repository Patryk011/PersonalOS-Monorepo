package com.personalos.dashboard.dto;

import com.personalos.common.model.Money;
import com.personalos.common.model.PlannedPaymentStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "DashboardNextPayment", description = "Nearest upcoming unconfirmed recurring payment.")
public record DashboardNextPayment(
        @Schema(description = "Planned payment identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Payment name", example = "Electricity", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Planned payment amount in minor units", requiredMode = Schema.RequiredMode.REQUIRED)
        Money amount,

        @Schema(description = "Due date (YYYY-MM-DD)", example = "2027-01-15", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate dueDate,

        @Schema(description = "Calendar days from the requested date until dueDate (negative if overdue)", example = "2", requiredMode = Schema.RequiredMode.REQUIRED)
        int daysUntilDue,

        @Schema(description = "Payment confirmation status", requiredMode = Schema.RequiredMode.REQUIRED)
        PlannedPaymentStatus status
) {}
