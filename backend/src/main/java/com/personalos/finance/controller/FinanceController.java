package com.personalos.finance.controller;

import com.personalos.common.exception.ApiProblemDetail;
import com.personalos.finance.dto.ConfirmPlannedPaymentRequest;
import com.personalos.finance.dto.CreateCategoryRequest;
import com.personalos.finance.dto.CreateIncomeSourceRequest;
import com.personalos.finance.dto.CreateRecurringExpenseRequest;
import com.personalos.finance.dto.CreateSavingsContributionRequest;
import com.personalos.finance.dto.CreateSavingsGoalRequest;
import com.personalos.finance.dto.CreateTransactionRequest;
import com.personalos.finance.dto.FinanceCategoryResponse;
import com.personalos.finance.dto.FinanceCategoryTrendsResponse;
import com.personalos.finance.dto.FinanceMonthlySummaryResponse;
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
import com.personalos.finance.service.FinanceService;
import com.personalos.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/finance")
@RequiredArgsConstructor
@Tag(name = "Finance", description = "Manual personal finance: income sources, recurring bills, planned payment confirmations, transactions, budgets, savings goals, and monthly balance")
@SecurityRequirement(name = "sessionCookie")
public class FinanceController {

    private final FinanceService financeService;

    @GetMapping(value = "/summary", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFinanceMonthlySummary", summary = "Get monthly Finance summary and previous-month comparison")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Monthly finance summary returned"),
            @ApiResponse(responseCode = "401", description = "Not authenticated",
                    content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE, schema = @Schema(implementation = ApiProblemDetail.class)))
    })
    public ResponseEntity<FinanceMonthlySummaryResponse> getMonthlySummary(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Month in YYYY-MM format (defaults to current month)", example = "2027-01")
            @RequestParam(required = false) YearMonth month,
            @Parameter(description = "Optional reference day for same-day previous-month comparison", example = "2027-01-13")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate asOfDate
    ) {
        return ResponseEntity.ok(financeService.getMonthlySummary(currentUser.userId(), month, asOfDate));
    }

    @GetMapping(value = "/reports/yearly", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFinanceYearlyReport", summary = "Get 12-month yearly income, expense, and savings report")
    public ResponseEntity<FinanceYearlyReportResponse> getYearlyReport(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Calendar year (defaults to current year)", example = "2026")
            @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(financeService.getYearlyReport(currentUser.userId(), year));
    }

    @GetMapping(value = "/reports/category-trends", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "getFinanceCategoryTrends", summary = "Get multi-month category spending trends")
    public ResponseEntity<FinanceCategoryTrendsResponse> getCategoryTrends(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Parameter(description = "Ending month YYYY-MM (defaults to current month)", example = "2027-01")
            @RequestParam(required = false) YearMonth month,
            @RequestParam(defaultValue = "4") int months
    ) {
        return ResponseEntity.ok(financeService.getCategoryTrends(currentUser.userId(), month, months));
    }

    @GetMapping(value = "/categories", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listFinanceCategories", summary = "List expense categories")
    public ResponseEntity<List<FinanceCategoryResponse>> listCategories(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(financeService.listCategories(currentUser.userId()));
    }

    @PostMapping(value = "/categories", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createFinanceCategory",
            summary = "Create an expense category (optionally with a monthly budget limit)",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<FinanceCategoryResponse> createCategory(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateCategoryRequest request
    ) {
        FinanceCategoryResponse created = financeService.createCategory(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/categories/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateFinanceCategory",
            summary = "Rename an expense category",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<FinanceCategoryResponse> updateCategory(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateCategoryRequest request
    ) {
        return ResponseEntity.ok(financeService.updateCategory(currentUser.userId(), id, request));
    }

    @DeleteMapping("/categories/{id}")
    @Operation(
            operationId = "deleteFinanceCategory",
            summary = "Delete an expense category",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteCategory(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteCategory(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping(value = "/budgets", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "saveFinanceBudget",
            summary = "Set effective-dated monthly budget limit for a category",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> saveBudget(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody SaveBudgetRequest request
    ) {
        financeService.saveBudget(currentUser.userId(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/income-sources", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listIncomeSources", summary = "List recurring income sources")
    public ResponseEntity<List<IncomeSourceResponse>> listIncomeSources(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(financeService.listIncomeSources(currentUser.userId()));
    }

    @PostMapping(value = "/income-sources", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createIncomeSource",
            summary = "Create a recurring income source",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<IncomeSourceResponse> createIncomeSource(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateIncomeSourceRequest request
    ) {
        IncomeSourceResponse created = financeService.createIncomeSource(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/income-sources/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateIncomeSource",
            summary = "Update a recurring income source and propagate to PLANNED payments from the current month onward",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<IncomeSourceResponse> updateIncomeSource(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateIncomeSourceRequest request
    ) {
        return ResponseEntity.ok(financeService.updateIncomeSource(currentUser.userId(), id, request));
    }

    @DeleteMapping("/income-sources/{id}")
    @Operation(
            operationId = "deleteIncomeSource",
            summary = "Delete a recurring income source",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteIncomeSource(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteIncomeSource(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/recurring-expenses", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listRecurringExpenses", summary = "List recurring monthly bills")
    public ResponseEntity<List<RecurringExpenseResponse>> listRecurringExpenses(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(financeService.listRecurringExpenses(currentUser.userId()));
    }

    @PostMapping(value = "/recurring-expenses", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createRecurringExpense",
            summary = "Create a recurring monthly expense",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<RecurringExpenseResponse> createRecurringExpense(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateRecurringExpenseRequest request
    ) {
        RecurringExpenseResponse created = financeService.createRecurringExpense(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/recurring-expenses/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateRecurringExpense",
            summary = "Update a recurring monthly expense and propagate to PLANNED payments from the current month onward",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<RecurringExpenseResponse> updateRecurringExpense(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRecurringExpenseRequest request
    ) {
        return ResponseEntity.ok(financeService.updateRecurringExpense(currentUser.userId(), id, request));
    }

    @DeleteMapping("/recurring-expenses/{id}")
    @Operation(
            operationId = "deleteRecurringExpense",
            summary = "Delete a recurring monthly expense",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteRecurringExpense(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteRecurringExpense(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/planned-payments", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listPlannedPayments", summary = "Materialize and list planned bills & income for a month")
    public ResponseEntity<List<PlannedPaymentResponse>> listPlannedPayments(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) YearMonth month
    ) {
        return ResponseEntity.ok(financeService.listPlannedPayments(currentUser.userId(), month));
    }

    @PostMapping(value = "/planned-payments/{id}/confirm", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "confirmPlannedPayment",
            summary = "Confirm a planned bill or expected income with actual amount and date",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<TransactionResponse> confirmPlannedPayment(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody(required = false) ConfirmPlannedPaymentRequest request
    ) {
        return ResponseEntity.ok(financeService.confirmPlannedPayment(currentUser.userId(), id, request));
    }

    @PostMapping(value = "/planned-payments/{id}/skip", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "skipPlannedPayment",
            summary = "Skip a planned payment for the current month",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<PlannedPaymentResponse> skipPlannedPayment(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(financeService.skipPlannedPayment(currentUser.userId(), id));
    }

    @PostMapping(value = "/planned-payments/{id}/reopen", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "reopenPlannedPayment",
            summary = "Reopen a skipped planned payment back to PLANNED",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<PlannedPaymentResponse> reopenPlannedPayment(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(financeService.reopenPlannedPayment(currentUser.userId(), id));
    }

    @GetMapping(value = "/transactions", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listTransactions", summary = "List confirmed transactions for a month with optional filters")
    public ResponseEntity<List<TransactionResponse>> listTransactions(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) YearMonth month,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(financeService.listTransactions(currentUser.userId(), month, categoryId, type, q));
    }

    @PostMapping(value = "/transactions", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createTransaction",
            summary = "Add a confirmed expense or income transaction",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<TransactionResponse> createTransaction(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateTransactionRequest request
    ) {
        TransactionResponse created = financeService.createTransaction(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/transactions/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateTransaction",
            summary = "Update a confirmed transaction",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<TransactionResponse> updateTransaction(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTransactionRequest request
    ) {
        return ResponseEntity.ok(financeService.updateTransaction(currentUser.userId(), id, request));
    }

    @DeleteMapping("/transactions/{id}")
    @Operation(
            operationId = "deleteTransaction",
            summary = "Delete a confirmed transaction",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteTransaction(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteTransaction(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/savings-goals", produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(operationId = "listSavingsGoals", summary = "List savings goals with confirmed progress")
    public ResponseEntity<List<SavingsGoalResponse>> listSavingsGoals(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(financeService.listSavingsGoals(currentUser.userId()));
    }

    @PostMapping(value = "/savings-goals", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "createSavingsGoal",
            summary = "Create a savings goal",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<SavingsGoalResponse> createSavingsGoal(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateSavingsGoalRequest request
    ) {
        SavingsGoalResponse created = financeService.createSavingsGoal(currentUser.userId(), request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/savings-goals/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateSavingsGoal",
            summary = "Update a savings goal",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<SavingsGoalResponse> updateSavingsGoal(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSavingsGoalRequest request
    ) {
        return ResponseEntity.ok(financeService.updateSavingsGoal(currentUser.userId(), id, request));
    }

    @DeleteMapping("/savings-goals/{id}")
    @Operation(
            operationId = "deleteSavingsGoal",
            summary = "Delete a savings goal",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteSavingsGoal(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteSavingsGoal(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/savings-goals/{id}/contributions", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "addSavingsContribution",
            summary = "Add a confirmed or planned contribution to a savings goal",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<SavingsContributionResponse> addSavingsContribution(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody CreateSavingsContributionRequest request
    ) {
        SavingsContributionResponse created = financeService.addSavingsContribution(currentUser.userId(), id, request);
        URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/v1/finance/savings-contributions/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping(value = "/savings-goals/{goalId}/contributions/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            operationId = "updateSavingsContribution",
            summary = "Update or confirm a savings goal contribution",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<SavingsContributionResponse> updateSavingsContribution(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID goalId,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSavingsContributionRequest request
    ) {
        return ResponseEntity.ok(financeService.updateSavingsContribution(currentUser.userId(), goalId, id, request));
    }

    @DeleteMapping("/savings-contributions/{id}")
    @Operation(
            operationId = "deleteSavingsContribution",
            summary = "Delete a savings contribution",
            security = {@SecurityRequirement(name = "sessionCookie"), @SecurityRequirement(name = "csrfToken")}
    )
    public ResponseEntity<Void> deleteSavingsContribution(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable UUID id
    ) {
        financeService.deleteSavingsContribution(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }
}
