package com.personalos.finance.dto;

import com.personalos.common.model.Money;
import com.personalos.common.model.PlannedPaymentStatus;
import com.personalos.finance.model.TransactionType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.UUID;

@Schema(name = "PlannedPaymentResponse", description = "A materialized monthly planned income or recurring bill awaiting confirmation.")
public record PlannedPaymentResponse(
        @Schema(description = "Planned payment identifier", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID id,

        @Schema(description = "Whether INCOME or EXPENSE", requiredMode = Schema.RequiredMode.REQUIRED)
        TransactionType sourceType,

        @Schema(description = "Originating income source or recurring expense ID", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED)
        UUID sourceId,

        @Schema(description = "Month (YYYY-MM)", example = "2027-01", requiredMode = Schema.RequiredMode.REQUIRED)
        String yearMonth,

        @Schema(description = "Payment title", example = "Electricity", requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "Planned amount", requiredMode = Schema.RequiredMode.REQUIRED)
        Money plannedAmount,

        @Schema(description = "Due date (clamped to month length)", example = "2027-01-15", requiredMode = Schema.RequiredMode.REQUIRED)
        LocalDate dueDate,

        @Schema(description = "Confirmation status", requiredMode = Schema.RequiredMode.REQUIRED)
        PlannedPaymentStatus status,

        @Schema(description = "Confirmed transaction ID if confirmed, else null", format = "uuid", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        UUID confirmedTransactionId,

        @Schema(description = "Confirmed actual amount if confirmed, else null", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        Money confirmedAmount,

        @Schema(description = "Confirmed actual payment date (YYYY-MM-DD) if confirmed, else null", example = "2027-01-13", requiredMode = Schema.RequiredMode.REQUIRED, nullable = true)
        LocalDate confirmedDate
) {}
