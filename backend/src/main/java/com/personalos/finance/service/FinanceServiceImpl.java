package com.personalos.finance.service;

import com.personalos.common.encryption.FinanceDataEncryptor;
import com.personalos.common.exception.ConflictException;
import com.personalos.common.exception.InvalidRequestException;
import com.personalos.common.exception.ResourceNotFoundException;
import com.personalos.common.model.Money;
import com.personalos.common.model.PlannedPaymentStatus;
import com.personalos.dashboard.dto.DashboardNextPayment;
import com.personalos.finance.dto.CategoryBudgetStatusResponse;
import com.personalos.finance.dto.CategoryTrendRow;
import com.personalos.finance.dto.ConfirmPlannedPaymentRequest;
import com.personalos.finance.dto.CreateCategoryRequest;
import com.personalos.finance.dto.CreateIncomeSourceRequest;
import com.personalos.finance.dto.CreateRecurringExpenseRequest;
import com.personalos.finance.dto.CreateSavingsContributionRequest;
import com.personalos.finance.dto.CreateSavingsGoalRequest;
import com.personalos.finance.dto.CreateTransactionRequest;
import com.personalos.finance.dto.FinanceCategoryResponse;
import com.personalos.finance.dto.FinanceCategoryTrendsResponse;
import com.personalos.finance.dto.FinanceMonthTotal;
import com.personalos.finance.dto.FinanceMonthlySummaryResponse;
import com.personalos.finance.dto.FinanceRangeTotals;
import com.personalos.finance.dto.FinanceYearlyReportResponse;
import com.personalos.finance.dto.IncomeSourceResponse;
import com.personalos.finance.dto.PlannedPaymentResponse;
import com.personalos.finance.dto.RecurringExpenseResponse;
import com.personalos.finance.dto.SaveBudgetRequest;
import com.personalos.finance.dto.SavingsContributionResponse;
import com.personalos.finance.dto.SavingsGoalResponse;
import com.personalos.finance.dto.TransactionResponse;
import com.personalos.finance.dto.UpdateCategoryRequest;
import com.personalos.finance.dto.UpdateIncomeSourceRequest;
import com.personalos.finance.dto.UpdateRecurringExpenseRequest;
import com.personalos.finance.dto.UpdateSavingsContributionRequest;
import com.personalos.finance.dto.UpdateSavingsGoalRequest;
import com.personalos.finance.dto.UpdateTransactionRequest;
import com.personalos.finance.model.FinanceBudgetEntity;
import com.personalos.finance.model.FinanceCategoryEntity;
import com.personalos.finance.model.FinanceTransactionEntity;
import com.personalos.finance.model.IncomeSourceEntity;
import com.personalos.finance.model.PlannedPaymentEntity;
import com.personalos.finance.model.RecurringExpenseEntity;
import com.personalos.finance.model.SavingsContributionEntity;
import com.personalos.finance.model.SavingsGoalEntity;
import com.personalos.finance.model.TransactionType;
import com.personalos.finance.repository.FinanceBudgetRepository;
import com.personalos.finance.repository.FinanceCategoryRepository;
import com.personalos.finance.repository.FinanceTransactionRepository;
import com.personalos.finance.repository.IncomeSourceRepository;
import com.personalos.finance.repository.PlannedPaymentRepository;
import com.personalos.finance.repository.RecurringExpenseRepository;
import com.personalos.finance.repository.SavingsContributionRepository;
import com.personalos.finance.repository.SavingsGoalRepository;
import com.personalos.user.dto.UserSettingsResponse;
import com.personalos.user.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FinanceServiceImpl implements FinanceService {

    private final FinanceCategoryRepository categoryRepository;
    private final FinanceBudgetRepository budgetRepository;
    private final IncomeSourceRepository incomeSourceRepository;
    private final RecurringExpenseRepository recurringExpenseRepository;
    private final FinanceTransactionRepository transactionRepository;
    private final PlannedPaymentRepository plannedPaymentRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final SavingsContributionRepository savingsContributionRepository;
    private final PlannedPaymentMaterializer materializer;
    private final FinanceDataEncryptor dataEncryptor;
    private final AccountService accountService;
    private final Clock clock;

    @Override
    public FinanceMonthlySummaryResponse getMonthlySummary(UUID userId, YearMonth requestedMonth, LocalDate asOfDate) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        String currency = settings.currency();
        LocalDate today = clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate();
        YearMonth month = requestedMonth != null ? requestedMonth : YearMonth.from(today);
        LocalDate effectiveAsOf = asOfDate != null
                ? asOfDate
                : (month.equals(YearMonth.from(today)) ? today : month.atEndOfMonth());

        materializer.ensureMonthMaterialized(userId, month);

        List<PlannedPaymentEntity> payments = sortPlannedPayments(plannedPaymentRepository
                .findByUserIdAndYearMonthOrderByDueDateAsc(userId, month.toString()));
        List<FinanceTransactionEntity> monthTx = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
                        userId, month.atDay(1), month.atEndOfMonth()
                );
        List<SavingsContributionEntity> monthSavings = savingsContributionRepository
                .findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(
                        userId, month.atDay(1), month.atEndOfMonth()
                );

        long confirmedIncome = monthTx.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();

        long confirmedExpenses = monthTx.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();

        long confirmedRecurringExpenses = monthTx.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE && t.isRecurring())
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();

        long awaitingRecurringExpenses = payments.stream()
                .filter(p -> p.getSourceType() == TransactionType.EXPENSE && p.getStatus() == PlannedPaymentStatus.PLANNED)
                .mapToLong(PlannedPaymentEntity::getPlannedAmountMinor)
                .sum();

        long plannedRecurringExpenses = payments.stream()
                .filter(p -> p.getSourceType() == TransactionType.EXPENSE && p.getStatus() != PlannedPaymentStatus.SKIPPED)
                .mapToLong(PlannedPaymentEntity::getPlannedAmountMinor)
                .sum();

        long plannedRecurringIncome = payments.stream()
                .filter(p -> p.getSourceType() == TransactionType.INCOME && p.getStatus() != PlannedPaymentStatus.SKIPPED)
                .mapToLong(PlannedPaymentEntity::getPlannedAmountMinor)
                .sum();
        long irregularIncome = monthTx.stream()
                .filter(t -> t.getType() == TransactionType.INCOME && !t.isRecurring())
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();
        long plannedIncome = plannedRecurringIncome + irregularIncome;

        long confirmedSavings = monthSavings.stream()
                .filter(SavingsContributionEntity::isConfirmed)
                .mapToLong(SavingsContributionEntity::getAmountMinor)
                .sum();

        List<CategoryBudgetStatusResponse> categoryStatuses = buildCategoryStatuses(userId, month, monthTx, currency);
        long totalBudgets = categoryStatuses.stream().mapToLong(c -> c.limit().amountMinor()).sum();
        long plannedExpenses = plannedRecurringExpenses + totalBudgets;

        long balance = confirmedIncome - confirmedExpenses - confirmedSavings;
        BigDecimal savingsRate = computeSavingsRate(confirmedSavings, confirmedIncome);

        // Previous month comparison
        YearMonth prevMonth = month.minusMonths(1);
        int compareDay = Math.min(effectiveAsOf.getDayOfMonth(), prevMonth.lengthOfMonth());
        LocalDate prevSameDay = prevMonth.atDay(compareDay);

        List<FinanceTransactionEntity> prevTx = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
                        userId, prevMonth.atDay(1), prevMonth.atEndOfMonth()
                );
        List<SavingsContributionEntity> prevSavings = savingsContributionRepository
                .findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(
                        userId, prevMonth.atDay(1), prevMonth.atEndOfMonth()
                );

        long prevTotalExpenses = prevTx.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();
        long prevExpensesToSameDay = prevTx.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE && !t.getTransactionDate().isAfter(prevSameDay))
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();
        long prevConfirmedIncome = prevTx.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .mapToLong(FinanceTransactionEntity::getAmountMinor)
                .sum();
        long prevConfirmedSavings = prevSavings.stream()
                .filter(SavingsContributionEntity::isConfirmed)
                .mapToLong(SavingsContributionEntity::getAmountMinor)
                .sum();
        BigDecimal prevSavingsRate = computeSavingsRate(prevConfirmedSavings, prevConfirmedIncome);

        Map<UUID, FinanceTransactionEntity> confirmedTxById = loadConfirmedTransactionsById(userId, payments);
        List<PlannedPaymentResponse> recurringBills = payments.stream()
                .filter(p -> p.getSourceType() == TransactionType.EXPENSE)
                .map(p -> toPlannedPaymentResponse(p, confirmedTxById))
                .toList();
        List<PlannedPaymentResponse> plannedIncomeItems = payments.stream()
                .filter(p -> p.getSourceType() == TransactionType.INCOME)
                .map(p -> toPlannedPaymentResponse(p, confirmedTxById))
                .toList();

        return new FinanceMonthlySummaryResponse(
                month.toString(),
                new Money(confirmedIncome, currency),
                new Money(plannedIncome, currency),
                new Money(confirmedExpenses, currency),
                new Money(plannedExpenses, currency),
                new Money(confirmedRecurringExpenses, currency),
                new Money(awaitingRecurringExpenses, currency),
                new Money(confirmedSavings, currency),
                new Money(balance, currency),
                savingsRate,
                prevMonth.toString(),
                new Money(prevExpensesToSameDay, currency),
                new Money(prevTotalExpenses, currency),
                prevSavingsRate,
                categoryStatuses,
                recurringBills,
                plannedIncomeItems,
                listSavingsGoals(userId)
        );
    }

    @Override
    public Optional<DashboardNextPayment> getNextPayment(UUID userId, LocalDate referenceDate) {
        YearMonth currentMonth = YearMonth.from(referenceDate);
        materializer.ensureMonthMaterialized(userId, currentMonth);

        List<PlannedPaymentEntity> pending = plannedPaymentRepository
                .findByUserIdAndSourceTypeAndStatusOrderByDueDateAsc(
                        userId, TransactionType.EXPENSE, PlannedPaymentStatus.PLANNED
                );
        if (pending.isEmpty()) {
            materializer.ensureMonthMaterialized(userId, currentMonth.plusMonths(1));
            pending = plannedPaymentRepository
                    .findByUserIdAndSourceTypeAndStatusOrderByDueDateAsc(
                            userId, TransactionType.EXPENSE, PlannedPaymentStatus.PLANNED
                    );
        }

        return pending.stream()
                .min(Comparator.comparing(PlannedPaymentEntity::getDueDate))
                .map(p -> new DashboardNextPayment(
                        p.getId(),
                        p.getTitle(),
                        new Money(p.getPlannedAmountMinor(), p.getCurrency()),
                        p.getDueDate(),
                        (int) ChronoUnit.DAYS.between(referenceDate, p.getDueDate()),
                        p.getStatus()
                ));
    }

    @Override
    public FinanceRangeTotals getRangeTotals(UUID userId, LocalDate from, LocalDate to) {
        String currency = accountService.getSettings(userId).currency();
        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(userId, from, to);
        List<SavingsContributionEntity> savings = savingsContributionRepository
                .findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(userId, from, to);

        long income = txs.stream().filter(t -> t.getType() == TransactionType.INCOME)
                .mapToLong(FinanceTransactionEntity::getAmountMinor).sum();
        long expenses = txs.stream().filter(t -> t.getType() == TransactionType.EXPENSE)
                .mapToLong(FinanceTransactionEntity::getAmountMinor).sum();
        long saved = savings.stream().filter(SavingsContributionEntity::isConfirmed)
                .mapToLong(SavingsContributionEntity::getAmountMinor).sum();

        FinanceRangeTotals.ExpenseHighlight largestExpense = txs.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .max(Comparator.comparingLong(FinanceTransactionEntity::getAmountMinor))
                .map(t -> new FinanceRangeTotals.ExpenseHighlight(t.getTitle(), new Money(t.getAmountMinor(), currency)))
                .orElse(null);

        List<FinanceRangeTotals.IncomeItem> incomeItems = txs.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .sorted(Comparator.comparing(FinanceTransactionEntity::getTransactionDate)
                        .thenComparing(FinanceTransactionEntity::getCreatedAt))
                .map(t -> new FinanceRangeTotals.IncomeItem(
                        t.getTitle(),
                        new Money(t.getAmountMinor(), currency),
                        t.getTransactionDate()
                ))
                .toList();

        return new FinanceRangeTotals(
                from,
                to,
                new Money(income, currency),
                new Money(expenses, currency),
                new Money(saved, currency),
                largestExpense,
                incomeItems
        );
    }

    @Override
    public FinanceYearlyReportResponse getYearlyReport(UUID userId, Integer requestedYear) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        String currency = settings.currency();
        int year = requestedYear != null
                ? requestedYear
                : clock.instant().atZone(ZoneId.of(settings.timezone())).getYear();

        LocalDate from = LocalDate.of(year, 1, 1);
        LocalDate to = LocalDate.of(year, 12, 31);
        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(userId, from, to);
        List<SavingsContributionEntity> savings = savingsContributionRepository
                .findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(userId, from, to);

        long[] incomeByMonth = new long[12];
        long[] expenseByMonth = new long[12];
        long[] savingsByMonth = new long[12];

        for (FinanceTransactionEntity tx : txs) {
            int idx = tx.getTransactionDate().getMonthValue() - 1;
            if (tx.getType() == TransactionType.INCOME) {
                incomeByMonth[idx] += tx.getAmountMinor();
            } else {
                expenseByMonth[idx] += tx.getAmountMinor();
            }
        }
        for (SavingsContributionEntity sc : savings) {
            if (sc.isConfirmed()) {
                int idx = sc.getContributionDate().getMonthValue() - 1;
                savingsByMonth[idx] += sc.getAmountMinor();
            }
        }

        List<FinanceMonthTotal> months = new ArrayList<>(12);
        long totalIncome = 0;
        long totalExpenses = 0;
        long totalSavings = 0;
        for (int m = 1; m <= 12; m++) {
            long inc = incomeByMonth[m - 1];
            long exp = expenseByMonth[m - 1];
            long sav = savingsByMonth[m - 1];
            totalIncome += inc;
            totalExpenses += exp;
            totalSavings += sav;
            months.add(new FinanceMonthTotal(
                    YearMonth.of(year, m).toString(),
                    new Money(inc, currency),
                    new Money(exp, currency),
                    new Money(sav, currency),
                    new Money(inc - exp - sav, currency)
            ));
        }

        return new FinanceYearlyReportResponse(
                year,
                new Money(totalIncome, currency),
                new Money(totalExpenses, currency),
                new Money(totalSavings, currency),
                computeSavingsRate(totalSavings, totalIncome),
                months
        );
    }

    @Override
    public FinanceCategoryTrendsResponse getCategoryTrends(UUID userId, YearMonth requestedEndMonth, int monthsCount) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        String currency = settings.currency();
        YearMonth endMonth = requestedEndMonth != null
                ? requestedEndMonth
                : YearMonth.from(clock.instant().atZone(ZoneId.of(settings.timezone())).toLocalDate());
        int count = Math.max(1, Math.min(monthsCount, 12));
        YearMonth startMonth = endMonth.minusMonths(count - 1L);

        List<YearMonth> window = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            window.add(startMonth.plusMonths(i));
        }

        List<FinanceCategoryEntity> categories = loadCategoriesSorted(userId);
        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
                        userId, startMonth.atDay(1), endMonth.atEndOfMonth()
                );

        Map<UUID, Map<YearMonth, Long>> spent = new HashMap<>();
        for (FinanceTransactionEntity tx : txs) {
            if (tx.getType() == TransactionType.EXPENSE && tx.getCategoryId() != null) {
                YearMonth ym = YearMonth.from(tx.getTransactionDate());
                spent.computeIfAbsent(tx.getCategoryId(), k -> new HashMap<>())
                        .merge(ym, tx.getAmountMinor(), Long::sum);
            }
        }

        List<CategoryTrendRow> rows = categories.stream()
                .map(cat -> {
                    Map<YearMonth, Long> byMonth = spent.getOrDefault(cat.getId(), Map.of());
                    List<Money> totals = window.stream()
                            .map(ym -> new Money(byMonth.getOrDefault(ym, 0L), currency))
                            .toList();
                    return new CategoryTrendRow(cat.getId(), cat.getName(), totals);
                })
                .toList();

        return new FinanceCategoryTrendsResponse(
                window.stream().map(YearMonth::toString).toList(),
                rows
        );
    }

    @Override
    public List<FinanceMonthTotal> getRecentMonthTotals(UUID userId, YearMonth endMonth, int monthsCount) {
        String currency = accountService.getSettings(userId).currency();
        int count = Math.max(1, Math.min(monthsCount, 12));
        YearMonth startMonth = endMonth.minusMonths(count - 1L);

        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
                        userId, startMonth.atDay(1), endMonth.atEndOfMonth()
                );
        List<SavingsContributionEntity> savings = savingsContributionRepository
                .findByUserIdAndContributionDateBetweenOrderByContributionDateDesc(
                        userId, startMonth.atDay(1), endMonth.atEndOfMonth()
                );

        Map<YearMonth, Long> incomeMap = new HashMap<>();
        Map<YearMonth, Long> expenseMap = new HashMap<>();
        Map<YearMonth, Long> savingsMap = new HashMap<>();
        for (FinanceTransactionEntity tx : txs) {
            YearMonth ym = YearMonth.from(tx.getTransactionDate());
            if (tx.getType() == TransactionType.INCOME) {
                incomeMap.merge(ym, tx.getAmountMinor(), Long::sum);
            } else {
                expenseMap.merge(ym, tx.getAmountMinor(), Long::sum);
            }
        }
        for (SavingsContributionEntity sc : savings) {
            if (sc.isConfirmed()) {
                savingsMap.merge(YearMonth.from(sc.getContributionDate()), sc.getAmountMinor(), Long::sum);
            }
        }

        List<FinanceMonthTotal> result = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            YearMonth ym = startMonth.plusMonths(i);
            long inc = incomeMap.getOrDefault(ym, 0L);
            long exp = expenseMap.getOrDefault(ym, 0L);
            long sav = savingsMap.getOrDefault(ym, 0L);
            result.add(new FinanceMonthTotal(
                    ym.toString(),
                    new Money(inc, currency),
                    new Money(exp, currency),
                    new Money(sav, currency),
                    new Money(inc - exp - sav, currency)
            ));
        }
        return result;
    }

    @Override
    public List<FinanceCategoryResponse> listCategories(UUID userId) {
        return loadCategoriesSorted(userId).stream()
                .map(c -> new FinanceCategoryResponse(c.getId(), c.getName()))
                .toList();
    }

    @Override
    @Transactional
    public FinanceCategoryResponse createCategory(UUID userId, CreateCategoryRequest request) {
        String name = request.name().trim();
        String nameKey = dataEncryptor.computeCategoryNameKey(userId, name);
        if (categoryRepository.findByUserIdAndNameKey(userId, nameKey).isPresent()) {
            throw new ConflictException("CATEGORY_ALREADY_EXISTS", "A category with this name already exists");
        }
        Instant now = clock.instant();
        FinanceCategoryEntity category = categoryRepository.save(
                new FinanceCategoryEntity(UUID.randomUUID(), userId, name, nameKey, now)
        );
        if (request.monthlyLimitMinor() != null) {
            UserSettingsResponse settings = accountService.getSettings(userId);
            String effectiveMonth = request.effectiveFromMonth() != null
                    ? request.effectiveFromMonth()
                    : YearMonth.from(now.atZone(ZoneId.of(settings.timezone())).toLocalDate()).toString();
            budgetRepository.save(new FinanceBudgetEntity(
                    UUID.randomUUID(),
                    userId,
                    category.getId(),
                    effectiveMonth,
                    request.monthlyLimitMinor(),
                    settings.currency(),
                    now
            ));
        }
        return new FinanceCategoryResponse(category.getId(), category.getName());
    }

    @Override
    @Transactional
    public FinanceCategoryResponse updateCategory(UUID userId, UUID categoryId, UpdateCategoryRequest request) {
        FinanceCategoryEntity entity = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found"));
        String name = request.name().trim();
        String nameKey = dataEncryptor.computeCategoryNameKey(userId, name);
        categoryRepository.findByUserIdAndNameKey(userId, nameKey)
                .filter(existing -> !existing.getId().equals(categoryId))
                .ifPresent(existing -> {
                    throw new ConflictException("CATEGORY_ALREADY_EXISTS", "A category with this name already exists");
                });
        entity.setName(name);
        entity.setNameKey(nameKey);
        return new FinanceCategoryResponse(categoryRepository.save(entity).getId(), entity.getName());
    }

    @Override
    @Transactional
    public void deleteCategory(UUID userId, UUID categoryId) {
        FinanceCategoryEntity entity = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found"));
        categoryRepository.delete(entity);
    }

    @Override
    @Transactional
    public void saveBudget(UUID userId, SaveBudgetRequest request) {
        if (categoryRepository.findByIdAndUserId(request.categoryId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found");
        }
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        String effectiveMonth = request.effectiveFromMonth() != null
                ? request.effectiveFromMonth()
                : YearMonth.from(now.atZone(ZoneId.of(settings.timezone())).toLocalDate()).toString();

        FinanceBudgetEntity entity = budgetRepository
                .findByUserIdAndCategoryIdAndEffectiveFromMonth(userId, request.categoryId(), effectiveMonth)
                .orElseGet(() -> new FinanceBudgetEntity(
                        UUID.randomUUID(),
                        userId,
                        request.categoryId(),
                        effectiveMonth,
                        request.limitMinor(),
                        settings.currency(),
                        now
                ));
        entity.setLimitMinor(request.limitMinor());
        entity.setUpdatedAt(now);
        budgetRepository.save(entity);
    }

    @Override
    public List<IncomeSourceResponse> listIncomeSources(UUID userId) {
        return incomeSourceRepository.findByUserIdOrderByDayOfMonthAsc(userId).stream()
                .sorted(Comparator.comparingInt(IncomeSourceEntity::getDayOfMonth)
                        .thenComparing(IncomeSourceEntity::getName))
                .map(this::toIncomeSourceResponse)
                .toList();
    }

    @Override
    @Transactional
    public IncomeSourceResponse createIncomeSource(UUID userId, CreateIncomeSourceRequest request) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        IncomeSourceEntity entity = incomeSourceRepository.save(new IncomeSourceEntity(
                UUID.randomUUID(),
                userId,
                request.name().trim(),
                request.expectedAmountMinor(),
                settings.currency(),
                request.dayOfMonth().shortValue(),
                trimToNull(request.note()),
                now
        ));
        return toIncomeSourceResponse(entity);
    }

    @Override
    @Transactional
    public IncomeSourceResponse updateIncomeSource(UUID userId, UUID sourceId, UpdateIncomeSourceRequest request) {
        IncomeSourceEntity entity = incomeSourceRepository.findByIdAndUserId(sourceId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("INCOME_SOURCE_NOT_FOUND", "Income source not found"));

        if (request.name() != null) {
            String trimmed = request.name().trim();
            if (trimmed.isEmpty()) {
                throw new InvalidRequestException("INVALID_NAME", "Name must not be blank");
            }
            entity.setName(trimmed);
        }
        if (request.expectedAmountMinor() != null) {
            entity.setExpectedAmountMinor(request.expectedAmountMinor());
        }
        if (request.dayOfMonth() != null) {
            entity.setDayOfMonth(request.dayOfMonth().shortValue());
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        if (request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }

        Instant now = clock.instant();
        entity.setUpdatedAt(now);
        IncomeSourceEntity saved = incomeSourceRepository.save(entity);

        String currentYearMonth = currentYearMonth(userId, now);
        List<PlannedPaymentEntity> futurePlanned = plannedPaymentRepository
                .findByUserIdAndSourceTypeAndSourceIdAndStatusAndYearMonthGreaterThanEqual(
                        userId, TransactionType.INCOME, saved.getId(), PlannedPaymentStatus.PLANNED, currentYearMonth
                );
        if (!saved.isActive()) {
            if (!futurePlanned.isEmpty()) {
                plannedPaymentRepository.deleteAll(futurePlanned);
            }
        } else if (!futurePlanned.isEmpty()) {
            for (PlannedPaymentEntity payment : futurePlanned) {
                YearMonth ym = YearMonth.parse(payment.getYearMonth());
                payment.setTitle(saved.getName());
                payment.setPlannedAmountMinor(saved.getExpectedAmountMinor());
                payment.setDueDate(ym.atDay(Math.min(saved.getDayOfMonth(), ym.lengthOfMonth())));
                payment.setUpdatedAt(now);
            }
            plannedPaymentRepository.saveAll(futurePlanned);
        }

        return toIncomeSourceResponse(saved);
    }

    @Override
    @Transactional
    public void deleteIncomeSource(UUID userId, UUID sourceId) {
        IncomeSourceEntity entity = incomeSourceRepository.findByIdAndUserId(sourceId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("INCOME_SOURCE_NOT_FOUND", "Income source not found"));
        deleteFuturePlannedPayments(userId, TransactionType.INCOME, sourceId, clock.instant());
        incomeSourceRepository.delete(entity);
    }

    @Override
    public List<RecurringExpenseResponse> listRecurringExpenses(UUID userId) {
        return recurringExpenseRepository.findByUserIdOrderByDayOfMonthAsc(userId).stream()
                .sorted(Comparator.comparingInt(RecurringExpenseEntity::getDayOfMonth)
                        .thenComparing(RecurringExpenseEntity::getName))
                .map(this::toRecurringExpenseResponse)
                .toList();
    }

    @Override
    @Transactional
    public RecurringExpenseResponse createRecurringExpense(UUID userId, CreateRecurringExpenseRequest request) {
        if (request.categoryId() != null && categoryRepository.findByIdAndUserId(request.categoryId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found");
        }
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        RecurringExpenseEntity entity = recurringExpenseRepository.save(new RecurringExpenseEntity(
                UUID.randomUUID(),
                userId,
                request.name().trim(),
                request.categoryId(),
                request.expectedAmountMinor(),
                settings.currency(),
                request.dayOfMonth().shortValue(),
                now
        ));
        return toRecurringExpenseResponse(entity);
    }

    @Override
    @Transactional
    public RecurringExpenseResponse updateRecurringExpense(UUID userId, UUID expenseId, UpdateRecurringExpenseRequest request) {
        RecurringExpenseEntity entity = recurringExpenseRepository.findByIdAndUserId(expenseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("RECURRING_EXPENSE_NOT_FOUND", "Recurring expense not found"));

        if (request.name() != null) {
            String trimmed = request.name().trim();
            if (trimmed.isEmpty()) {
                throw new InvalidRequestException("INVALID_NAME", "Name must not be blank");
            }
            entity.setName(trimmed);
        }
        if (Boolean.TRUE.equals(request.clearCategory())) {
            entity.setCategoryId(null);
        } else if (request.categoryId() != null) {
            if (categoryRepository.findByIdAndUserId(request.categoryId(), userId).isEmpty()) {
                throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found");
            }
            entity.setCategoryId(request.categoryId());
        }
        if (request.expectedAmountMinor() != null) {
            entity.setExpectedAmountMinor(request.expectedAmountMinor());
        }
        if (request.dayOfMonth() != null) {
            entity.setDayOfMonth(request.dayOfMonth().shortValue());
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }

        Instant now = clock.instant();
        entity.setUpdatedAt(now);
        RecurringExpenseEntity saved = recurringExpenseRepository.save(entity);

        String currentYearMonth = currentYearMonth(userId, now);
        List<PlannedPaymentEntity> futurePlanned = plannedPaymentRepository
                .findByUserIdAndSourceTypeAndSourceIdAndStatusAndYearMonthGreaterThanEqual(
                        userId, TransactionType.EXPENSE, saved.getId(), PlannedPaymentStatus.PLANNED, currentYearMonth
                );
        if (!saved.isActive()) {
            if (!futurePlanned.isEmpty()) {
                plannedPaymentRepository.deleteAll(futurePlanned);
            }
        } else if (!futurePlanned.isEmpty()) {
            for (PlannedPaymentEntity payment : futurePlanned) {
                YearMonth ym = YearMonth.parse(payment.getYearMonth());
                payment.setTitle(saved.getName());
                payment.setCategoryId(saved.getCategoryId());
                payment.setPlannedAmountMinor(saved.getExpectedAmountMinor());
                payment.setDueDate(ym.atDay(Math.min(saved.getDayOfMonth(), ym.lengthOfMonth())));
                payment.setUpdatedAt(now);
            }
            plannedPaymentRepository.saveAll(futurePlanned);
        }

        return toRecurringExpenseResponse(saved);
    }

    @Override
    @Transactional
    public void deleteRecurringExpense(UUID userId, UUID expenseId) {
        RecurringExpenseEntity entity = recurringExpenseRepository.findByIdAndUserId(expenseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("RECURRING_EXPENSE_NOT_FOUND", "Recurring expense not found"));
        deleteFuturePlannedPayments(userId, TransactionType.EXPENSE, expenseId, clock.instant());
        recurringExpenseRepository.delete(entity);
    }

    @Override
    public List<PlannedPaymentResponse> listPlannedPayments(UUID userId, YearMonth requestedMonth) {
        YearMonth month = requestedMonth != null
                ? requestedMonth
                : YearMonth.from(clock.instant().atZone(ZoneId.of(accountService.getSettings(userId).timezone())).toLocalDate());
        materializer.ensureMonthMaterialized(userId, month);
        List<PlannedPaymentEntity> payments = sortPlannedPayments(plannedPaymentRepository
                .findByUserIdAndYearMonthOrderByDueDateAsc(userId, month.toString()));
        Map<UUID, FinanceTransactionEntity> confirmedTxById = loadConfirmedTransactionsById(userId, payments);
        return payments.stream()
                .map(p -> toPlannedPaymentResponse(p, confirmedTxById))
                .toList();
    }

    @Override
    public List<PlannedPaymentResponse> listPlannedPaymentsInRange(UUID userId, LocalDate from, LocalDate to) {
        YearMonth startMonth = YearMonth.from(from);
        YearMonth endMonth = YearMonth.from(to);
        for (YearMonth cursor = startMonth; !cursor.isAfter(endMonth); cursor = cursor.plusMonths(1)) {
            materializer.ensureMonthMaterialized(userId, cursor);
        }
        List<PlannedPaymentEntity> payments = sortPlannedPayments(plannedPaymentRepository
                .findByUserIdAndDueDateBetweenOrderByDueDateAsc(userId, from, to));
        Map<UUID, FinanceTransactionEntity> confirmedTxById = loadConfirmedTransactionsById(userId, payments);
        return payments.stream()
                .map(p -> toPlannedPaymentResponse(p, confirmedTxById))
                .toList();
    }

    @Override
    @Transactional
    public TransactionResponse confirmPlannedPayment(
            UUID userId,
            UUID paymentId,
            ConfirmPlannedPaymentRequest request
    ) {
        PlannedPaymentEntity payment = plannedPaymentRepository.findByIdAndUserId(paymentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("PLANNED_PAYMENT_NOT_FOUND", "Planned payment not found"));

        if (payment.getStatus() == PlannedPaymentStatus.CONFIRMED && payment.getConfirmedTransactionId() != null) {
            FinanceTransactionEntity existingTx = transactionRepository
                    .findByIdAndUserId(payment.getConfirmedTransactionId(), userId)
                    .orElseThrow(() -> new ConflictException("PAYMENT_ALREADY_CONFIRMED", "Payment is already confirmed"));
            return toTransactionResponse(existingTx, loadCategoryNames(userId));
        }

        if (request != null && request.clientId() != null) {
            Optional<FinanceTransactionEntity> replay = transactionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (replay.isPresent()) {
                return toTransactionResponse(replay.get(), loadCategoryNames(userId));
            }
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate paidDate = request != null && request.paidDate() != null
                ? request.paidDate()
                : now.atZone(ZoneId.of(settings.timezone())).toLocalDate();
        long amount = request != null && request.actualAmountMinor() != null
                ? request.actualAmountMinor()
                : payment.getPlannedAmountMinor();

        FinanceTransactionEntity tx = transactionRepository.save(new FinanceTransactionEntity(
                UUID.randomUUID(),
                userId,
                request != null ? request.clientId() : null,
                payment.getSourceType(),
                payment.getTitle(),
                payment.getCategoryId(),
                amount,
                payment.getCurrency(),
                paidDate,
                true,
                null,
                now
        ));

        payment.setStatus(PlannedPaymentStatus.CONFIRMED);
        payment.setConfirmedTransactionId(tx.getId());
        payment.setUpdatedAt(now);
        plannedPaymentRepository.save(payment);

        return toTransactionResponse(tx, loadCategoryNames(userId));
    }

    @Override
    @Transactional
    public PlannedPaymentResponse skipPlannedPayment(UUID userId, UUID paymentId) {
        PlannedPaymentEntity payment = plannedPaymentRepository.findByIdAndUserId(paymentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("PLANNED_PAYMENT_NOT_FOUND", "Planned payment not found"));

        if (payment.getStatus() == PlannedPaymentStatus.CONFIRMED) {
            throw new ConflictException("PAYMENT_ALREADY_CONFIRMED", "Confirmed payments cannot be skipped");
        }

        payment.setStatus(PlannedPaymentStatus.SKIPPED);
        payment.setUpdatedAt(clock.instant());
        return toPlannedPaymentResponse(plannedPaymentRepository.save(payment), Map.of());
    }

    @Override
    @Transactional
    public PlannedPaymentResponse reopenPlannedPayment(UUID userId, UUID paymentId) {
        PlannedPaymentEntity payment = plannedPaymentRepository.findByIdAndUserId(paymentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("PLANNED_PAYMENT_NOT_FOUND", "Planned payment not found"));

        if (payment.getStatus() != PlannedPaymentStatus.SKIPPED) {
            throw new ConflictException("PAYMENT_NOT_SKIPPED", "Only skipped planned payments can be reopened");
        }

        payment.setStatus(PlannedPaymentStatus.PLANNED);
        payment.setUpdatedAt(clock.instant());
        return toPlannedPaymentResponse(plannedPaymentRepository.save(payment), Map.of());
    }

    @Override
    public List<TransactionResponse> listTransactions(
            UUID userId,
            YearMonth requestedMonth,
            UUID categoryId,
            TransactionType type,
            String query
    ) {
        YearMonth month = requestedMonth != null
                ? requestedMonth
                : YearMonth.from(clock.instant().atZone(ZoneId.of(accountService.getSettings(userId).timezone())).toLocalDate());

        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
                        userId, month.atDay(1), month.atEndOfMonth()
                );

        Map<UUID, String> categoryNames = loadCategoryNames(userId);
        String needle = query != null && !query.isBlank() ? query.trim().toLowerCase(Locale.ROOT) : null;

        return txs.stream()
                .filter(t -> categoryId == null || categoryId.equals(t.getCategoryId()))
                .filter(t -> type == null || type == t.getType())
                .filter(t -> needle == null || t.getTitle().toLowerCase(Locale.ROOT).contains(needle)
                        || (t.getNote() != null && t.getNote().toLowerCase(Locale.ROOT).contains(needle)))
                .map(t -> toTransactionResponse(t, categoryNames))
                .toList();
    }

    @Override
    @Transactional
    public TransactionResponse createTransaction(UUID userId, CreateTransactionRequest request) {
        if (request.clientId() != null) {
            Optional<FinanceTransactionEntity> existing = transactionRepository.findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                return toTransactionResponse(existing.get(), loadCategoryNames(userId));
            }
        }
        if (request.categoryId() != null && categoryRepository.findByIdAndUserId(request.categoryId(), userId).isEmpty()) {
            throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found");
        }

        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        LocalDate txDate = request.date() != null
                ? request.date()
                : now.atZone(ZoneId.of(settings.timezone())).toLocalDate();

        FinanceTransactionEntity entity = transactionRepository.save(new FinanceTransactionEntity(
                UUID.randomUUID(),
                userId,
                request.clientId(),
                request.type(),
                request.title().trim(),
                request.categoryId(),
                request.amountMinor(),
                settings.currency(),
                txDate,
                false,
                trimToNull(request.note()),
                now
        ));
        return toTransactionResponse(entity, loadCategoryNames(userId));
    }

    @Override
    @Transactional
    public TransactionResponse updateTransaction(UUID userId, UUID transactionId, UpdateTransactionRequest request) {
        FinanceTransactionEntity entity = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("TRANSACTION_NOT_FOUND", "Transaction not found"));

        if (request.title() != null) {
            entity.setTitle(request.title().trim());
        }
        if (Boolean.TRUE.equals(request.clearCategory())) {
            entity.setCategoryId(null);
        } else if (request.categoryId() != null) {
            if (categoryRepository.findByIdAndUserId(request.categoryId(), userId).isEmpty()) {
                throw new ResourceNotFoundException("CATEGORY_NOT_FOUND", "Category not found");
            }
            entity.setCategoryId(request.categoryId());
        }
        if (request.amountMinor() != null) {
            entity.setAmountMinor(request.amountMinor());
        }
        if (request.date() != null) {
            entity.setTransactionDate(request.date());
        }
        if (request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }
        entity.setUpdatedAt(clock.instant());

        return toTransactionResponse(transactionRepository.save(entity), loadCategoryNames(userId));
    }

    @Override
    @Transactional
    public void deleteTransaction(UUID userId, UUID transactionId) {
        FinanceTransactionEntity entity = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("TRANSACTION_NOT_FOUND", "Transaction not found"));
        Instant now = clock.instant();
        plannedPaymentRepository.findByUserIdAndConfirmedTransactionId(userId, transactionId)
                .ifPresent(payment -> {
                    payment.setStatus(PlannedPaymentStatus.PLANNED);
                    payment.setConfirmedTransactionId(null);
                    payment.setUpdatedAt(now);
                    plannedPaymentRepository.saveAndFlush(payment);
                });
        transactionRepository.delete(entity);
    }

    private String currentYearMonth(UUID userId, Instant now) {
        return YearMonth.from(
                now.atZone(ZoneId.of(accountService.getSettings(userId).timezone())).toLocalDate()
        ).toString();
    }

    private void deleteFuturePlannedPayments(UUID userId, TransactionType sourceType, UUID sourceId, Instant now) {
        List<PlannedPaymentEntity> futurePlanned = plannedPaymentRepository
                .findByUserIdAndSourceTypeAndSourceIdAndStatusAndYearMonthGreaterThanEqual(
                        userId, sourceType, sourceId, PlannedPaymentStatus.PLANNED, currentYearMonth(userId, now)
                );
        if (!futurePlanned.isEmpty()) {
            plannedPaymentRepository.deleteAll(futurePlanned);
        }
    }

    @Override
    public List<SavingsGoalResponse> listSavingsGoals(UUID userId) {
        List<SavingsGoalEntity> goals = savingsGoalRepository.findByUserIdOrderByCreatedAtAsc(userId);
        List<SavingsContributionEntity> allContributions = savingsContributionRepository
                .findByUserIdOrderByContributionDateDescCreatedAtDesc(userId);
        Map<UUID, List<SavingsContributionEntity>> byGoal = allContributions.stream()
                .collect(Collectors.groupingBy(SavingsContributionEntity::getGoalId));

        return goals.stream()
                .map(goal -> toSavingsGoalResponse(goal, byGoal.getOrDefault(goal.getId(), List.of())))
                .toList();
    }

    @Override
    @Transactional
    public SavingsGoalResponse createSavingsGoal(UUID userId, CreateSavingsGoalRequest request) {
        UserSettingsResponse settings = accountService.getSettings(userId);
        Instant now = clock.instant();
        SavingsGoalEntity entity = savingsGoalRepository.save(new SavingsGoalEntity(
                UUID.randomUUID(),
                userId,
                request.name().trim(),
                request.targetAmountMinor(),
                request.monthlyPlanMinor() != null ? request.monthlyPlanMinor() : 0L,
                settings.currency(),
                request.targetDate(),
                now
        ));
        return toSavingsGoalResponse(entity, List.of());
    }

    @Override
    @Transactional
    public SavingsGoalResponse updateSavingsGoal(UUID userId, UUID goalId, UpdateSavingsGoalRequest request) {
        SavingsGoalEntity entity = savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("SAVINGS_GOAL_NOT_FOUND", "Savings goal not found"));

        if (request.name() != null) {
            String trimmed = request.name().trim();
            if (trimmed.isEmpty()) {
                throw new InvalidRequestException("INVALID_NAME", "Name must not be blank");
            }
            entity.setName(trimmed);
        }
        if (request.targetAmountMinor() != null) {
            entity.setTargetAmountMinor(request.targetAmountMinor());
        }
        if (request.monthlyPlanMinor() != null) {
            entity.setMonthlyPlanMinor(request.monthlyPlanMinor());
        }
        if (Boolean.TRUE.equals(request.clearTargetDate())) {
            entity.setTargetDate(null);
        } else if (request.targetDate() != null) {
            entity.setTargetDate(request.targetDate());
        }
        entity.setUpdatedAt(clock.instant());

        SavingsGoalEntity saved = savingsGoalRepository.save(entity);
        List<SavingsContributionEntity> contributions = savingsContributionRepository
                .findByUserIdOrderByContributionDateDescCreatedAtDesc(userId).stream()
                .filter(c -> c.getGoalId().equals(saved.getId()))
                .toList();
        return toSavingsGoalResponse(saved, contributions);
    }

    @Override
    @Transactional
    public void deleteSavingsGoal(UUID userId, UUID goalId) {
        SavingsGoalEntity entity = savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("SAVINGS_GOAL_NOT_FOUND", "Savings goal not found"));
        savingsGoalRepository.delete(entity);
    }

    @Override
    @Transactional
    public SavingsContributionResponse addSavingsContribution(
            UUID userId,
            UUID goalId,
            CreateSavingsContributionRequest request
    ) {
        SavingsGoalEntity goal = savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("SAVINGS_GOAL_NOT_FOUND", "Savings goal not found"));

        if (request.clientId() != null) {
            Optional<SavingsContributionEntity> existing = savingsContributionRepository
                    .findByUserIdAndClientId(userId, request.clientId());
            if (existing.isPresent()) {
                return toSavingsContributionResponse(existing.get());
            }
        }

        Instant now = clock.instant();
        LocalDate date = request.date() != null
                ? request.date()
                : now.atZone(ZoneId.of(accountService.getSettings(userId).timezone())).toLocalDate();
        boolean confirmed = request.confirmed() == null || request.confirmed();

        SavingsContributionEntity entity = savingsContributionRepository.save(new SavingsContributionEntity(
                UUID.randomUUID(),
                userId,
                goal.getId(),
                request.clientId(),
                request.amountMinor(),
                goal.getCurrency(),
                date,
                confirmed,
                trimToNull(request.note()),
                now
        ));
        return toSavingsContributionResponse(entity);
    }

    @Override
    @Transactional
    public SavingsContributionResponse updateSavingsContribution(
            UUID userId,
            UUID goalId,
            UUID contributionId,
            UpdateSavingsContributionRequest request
    ) {
        SavingsContributionEntity entity = savingsContributionRepository
                .findByIdAndGoalIdAndUserId(contributionId, goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SAVINGS_CONTRIBUTION_NOT_FOUND",
                        "Savings contribution not found"
                ));

        if (request.amountMinor() != null) {
            entity.setAmountMinor(request.amountMinor());
        }
        if (request.date() != null) {
            entity.setContributionDate(request.date());
        }
        if (request.confirmed() != null) {
            entity.setConfirmed(request.confirmed());
        }
        if (request.note() != null) {
            entity.setNote(trimToNull(request.note()));
        }

        return toSavingsContributionResponse(savingsContributionRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteSavingsContribution(UUID userId, UUID contributionId) {
        SavingsContributionEntity entity = savingsContributionRepository.findByIdAndUserId(contributionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("SAVINGS_CONTRIBUTION_NOT_FOUND", "Savings contribution not found"));
        savingsContributionRepository.delete(entity);
    }

    private List<CategoryBudgetStatusResponse> buildCategoryStatuses(
            UUID userId,
            YearMonth month,
            List<FinanceTransactionEntity> monthTx,
            String currency
    ) {
        List<FinanceCategoryEntity> categories = loadCategoriesSorted(userId);
        List<FinanceBudgetEntity> budgetsDesc = budgetRepository
                .findByUserIdAndEffectiveFromMonthLessThanEqualOrderByEffectiveFromMonthDesc(userId, month.toString());

        Map<UUID, Long> effectiveLimitByCategory = new HashMap<>();
        for (FinanceBudgetEntity b : budgetsDesc) {
            effectiveLimitByCategory.putIfAbsent(b.getCategoryId(), b.getLimitMinor());
        }

        Map<UUID, Long> spentByCategory = new HashMap<>();
        for (FinanceTransactionEntity tx : monthTx) {
            if (tx.getType() == TransactionType.EXPENSE && !tx.isRecurring() && tx.getCategoryId() != null) {
                spentByCategory.merge(tx.getCategoryId(), tx.getAmountMinor(), Long::sum);
            }
        }

        List<CategoryBudgetStatusResponse> result = new ArrayList<>(categories.size());
        for (FinanceCategoryEntity cat : categories) {
            long limit = effectiveLimitByCategory.getOrDefault(cat.getId(), 0L);
            long spent = spentByCategory.getOrDefault(cat.getId(), 0L);
            result.add(new CategoryBudgetStatusResponse(
                    cat.getId(),
                    cat.getName(),
                    new Money(limit, currency),
                    new Money(spent, currency),
                    new Money(limit - spent, currency)
            ));
        }
        return result;
    }

    private BigDecimal computeSavingsRate(long confirmedSavings, long confirmedIncome) {
        if (confirmedIncome <= 0 || confirmedSavings <= 0) {
            return BigDecimal.ZERO.setScale(1, RoundingMode.HALF_UP);
        }
        return BigDecimal.valueOf(confirmedSavings)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(confirmedIncome), 1, RoundingMode.HALF_UP);
    }

    private Map<UUID, String> loadCategoryNames(UUID userId) {
        return categoryRepository.findByUserId(userId).stream()
                .collect(Collectors.toMap(FinanceCategoryEntity::getId, FinanceCategoryEntity::getName));
    }

    private List<FinanceCategoryEntity> loadCategoriesSorted(UUID userId) {
        return categoryRepository.findByUserId(userId).stream()
                .sorted(Comparator.comparing(FinanceCategoryEntity::getName))
                .toList();
    }

    private List<PlannedPaymentEntity> sortPlannedPayments(List<PlannedPaymentEntity> payments) {
        return payments.stream()
                .sorted(Comparator.comparing(PlannedPaymentEntity::getDueDate)
                        .thenComparing(PlannedPaymentEntity::getTitle))
                .toList();
    }

    private IncomeSourceResponse toIncomeSourceResponse(IncomeSourceEntity e) {
        return new IncomeSourceResponse(
                e.getId(),
                e.getName(),
                new Money(e.getExpectedAmountMinor(), e.getCurrency()),
                e.getDayOfMonth(),
                e.isActive(),
                e.getNote()
        );
    }

    private RecurringExpenseResponse toRecurringExpenseResponse(RecurringExpenseEntity e) {
        return new RecurringExpenseResponse(
                e.getId(),
                e.getName(),
                e.getCategoryId(),
                new Money(e.getExpectedAmountMinor(), e.getCurrency()),
                e.getDayOfMonth(),
                e.isActive()
        );
    }

    private Map<UUID, FinanceTransactionEntity> loadConfirmedTransactionsById(
            UUID userId,
            List<PlannedPaymentEntity> payments
    ) {
        List<UUID> txIds = payments.stream()
                .map(PlannedPaymentEntity::getConfirmedTransactionId)
                .filter(id -> id != null)
                .distinct()
                .toList();
        if (txIds.isEmpty()) {
            return Map.of();
        }
        return transactionRepository.findByUserIdAndIdIn(userId, txIds).stream()
                .collect(Collectors.toMap(FinanceTransactionEntity::getId, tx -> tx));
    }

    private PlannedPaymentResponse toPlannedPaymentResponse(
            PlannedPaymentEntity p,
            Map<UUID, FinanceTransactionEntity> confirmedTxById
    ) {
        FinanceTransactionEntity confirmedTx = p.getConfirmedTransactionId() != null
                ? confirmedTxById.get(p.getConfirmedTransactionId())
                : null;
        return new PlannedPaymentResponse(
                p.getId(),
                p.getSourceType(),
                p.getSourceId(),
                p.getYearMonth(),
                p.getTitle(),
                new Money(p.getPlannedAmountMinor(), p.getCurrency()),
                p.getDueDate(),
                p.getStatus(),
                p.getConfirmedTransactionId(),
                confirmedTx != null ? new Money(confirmedTx.getAmountMinor(), confirmedTx.getCurrency()) : null,
                confirmedTx != null ? confirmedTx.getTransactionDate() : null
        );
    }

    private TransactionResponse toTransactionResponse(FinanceTransactionEntity t, Map<UUID, String> categoryNames) {
        return new TransactionResponse(
                t.getId(),
                t.getType(),
                t.getTitle(),
                t.getCategoryId(),
                t.getCategoryId() != null ? categoryNames.get(t.getCategoryId()) : null,
                new Money(t.getAmountMinor(), t.getCurrency()),
                t.getTransactionDate(),
                t.isRecurring(),
                t.getNote()
        );
    }

    private SavingsContributionResponse toSavingsContributionResponse(SavingsContributionEntity c) {
        return new SavingsContributionResponse(
                c.getId(),
                c.getGoalId(),
                new Money(c.getAmountMinor(), c.getCurrency()),
                c.getContributionDate(),
                c.isConfirmed(),
                c.getNote()
        );
    }

    private SavingsGoalResponse toSavingsGoalResponse(
            SavingsGoalEntity goal,
            List<SavingsContributionEntity> contributions
    ) {
        long saved = contributions.stream()
                .filter(SavingsContributionEntity::isConfirmed)
                .mapToLong(SavingsContributionEntity::getAmountMinor)
                .sum();
        return new SavingsGoalResponse(
                goal.getId(),
                goal.getName(),
                new Money(goal.getTargetAmountMinor(), goal.getCurrency()),
                new Money(saved, goal.getCurrency()),
                new Money(goal.getMonthlyPlanMinor(), goal.getCurrency()),
                goal.getTargetDate(),
                contributions.stream().map(this::toSavingsContributionResponse).toList()
        );
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
