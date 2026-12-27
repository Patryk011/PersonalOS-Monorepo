package com.personalos.finance.service;

import com.personalos.dashboard.dto.DashboardNextPayment;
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
import com.personalos.finance.model.TransactionType;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FinanceService {

    FinanceMonthlySummaryResponse getMonthlySummary(UUID userId, YearMonth month, LocalDate asOfDate);

    Optional<DashboardNextPayment> getNextPayment(UUID userId, LocalDate referenceDate);

    FinanceRangeTotals getRangeTotals(UUID userId, LocalDate from, LocalDate to);

    FinanceYearlyReportResponse getYearlyReport(UUID userId, Integer year);

    FinanceCategoryTrendsResponse getCategoryTrends(UUID userId, YearMonth endMonth, int monthsCount);

    List<FinanceMonthTotal> getRecentMonthTotals(UUID userId, YearMonth endMonth, int monthsCount);

    List<FinanceCategoryResponse> listCategories(UUID userId);

    FinanceCategoryResponse createCategory(UUID userId, CreateCategoryRequest request);

    FinanceCategoryResponse updateCategory(UUID userId, UUID categoryId, UpdateCategoryRequest request);

    void deleteCategory(UUID userId, UUID categoryId);

    void saveBudget(UUID userId, SaveBudgetRequest request);

    List<IncomeSourceResponse> listIncomeSources(UUID userId);

    IncomeSourceResponse createIncomeSource(UUID userId, CreateIncomeSourceRequest request);

    IncomeSourceResponse updateIncomeSource(UUID userId, UUID sourceId, UpdateIncomeSourceRequest request);

    void deleteIncomeSource(UUID userId, UUID sourceId);

    List<RecurringExpenseResponse> listRecurringExpenses(UUID userId);

    RecurringExpenseResponse createRecurringExpense(UUID userId, CreateRecurringExpenseRequest request);

    RecurringExpenseResponse updateRecurringExpense(UUID userId, UUID expenseId, UpdateRecurringExpenseRequest request);

    void deleteRecurringExpense(UUID userId, UUID expenseId);

    List<PlannedPaymentResponse> listPlannedPayments(UUID userId, YearMonth month);

    List<PlannedPaymentResponse> listPlannedPaymentsInRange(UUID userId, LocalDate from, LocalDate to);

    TransactionResponse confirmPlannedPayment(UUID userId, UUID paymentId, ConfirmPlannedPaymentRequest request);

    PlannedPaymentResponse skipPlannedPayment(UUID userId, UUID paymentId);

    PlannedPaymentResponse reopenPlannedPayment(UUID userId, UUID paymentId);

    List<TransactionResponse> listTransactions(UUID userId, YearMonth month, UUID categoryId, TransactionType type, String query);

    TransactionResponse createTransaction(UUID userId, CreateTransactionRequest request);

    TransactionResponse updateTransaction(UUID userId, UUID transactionId, UpdateTransactionRequest request);

    void deleteTransaction(UUID userId, UUID transactionId);

    List<SavingsGoalResponse> listSavingsGoals(UUID userId);

    SavingsGoalResponse createSavingsGoal(UUID userId, CreateSavingsGoalRequest request);

    SavingsGoalResponse updateSavingsGoal(UUID userId, UUID goalId, UpdateSavingsGoalRequest request);

    void deleteSavingsGoal(UUID userId, UUID goalId);

    SavingsContributionResponse addSavingsContribution(UUID userId, UUID goalId, CreateSavingsContributionRequest request);

    SavingsContributionResponse updateSavingsContribution(
            UUID userId,
            UUID goalId,
            UUID contributionId,
            UpdateSavingsContributionRequest request
    );

    void deleteSavingsContribution(UUID userId, UUID contributionId);
}
