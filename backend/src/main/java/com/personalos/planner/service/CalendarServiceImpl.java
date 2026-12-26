package com.personalos.planner.service;

import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.model.PlanItemType;
import com.personalos.finance.dto.PlannedPaymentResponse;
import com.personalos.finance.service.FinanceService;
import com.personalos.planner.dto.CalendarDayResponse;
import com.personalos.planner.dto.CalendarResponse;
import com.personalos.planner.dto.PlanItemResponse;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.model.AppModule;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CalendarServiceImpl implements CalendarService {

    private static final long MAX_RANGE_DAYS = 62;

    private final PlanItemService planItemService;
    private final FinanceService financeService;
    private final AccountService accountService;

    @Override
    public CalendarResponse getCalendar(UUID userId, LocalDate from, LocalDate to, Set<PlanItemType> types) {
        if (to.isBefore(from)) {
            throw new InvalidRequestException("INVALID_DATE_RANGE", "'to' date must be on or after 'from' date");
        }
        long spanDays = ChronoUnit.DAYS.between(from, to) + 1;
        if (spanDays > MAX_RANGE_DAYS) {
            throw new InvalidRequestException(
                    "DATE_RANGE_TOO_LARGE",
                    "Calendar range cannot exceed " + MAX_RANGE_DAYS + " days"
            );
        }

        List<PlanItemResponse> items = planItemService.getPlanItemsInRange(userId, from, to);
        if (types != null && !types.isEmpty()) {
            items = items.stream().filter(i -> types.contains(i.type())).toList();
        }

        Map<LocalDate, List<PlanItemResponse>> grouped = items.stream()
                .collect(Collectors.groupingBy(PlanItemResponse::date));

        UserSettingsResponse settings = accountService.getSettings(userId);
        Map<LocalDate, List<PlannedPaymentResponse>> paymentsByDate = settings.enabledModules().contains(AppModule.FINANCE)
                ? financeService.listPlannedPaymentsInRange(userId, from, to).stream()
                        .collect(Collectors.groupingBy(PlannedPaymentResponse::dueDate))
                : Map.of();

        List<CalendarDayResponse> days = new ArrayList<>((int) spanDays);
        for (LocalDate cursor = from; !cursor.isAfter(to); cursor = cursor.plusDays(1)) {
            days.add(new CalendarDayResponse(
                    cursor,
                    grouped.getOrDefault(cursor, List.of()),
                    paymentsByDate.getOrDefault(cursor, List.of())
            ));
        }
        return new CalendarResponse(from, to, days);
    }
}
