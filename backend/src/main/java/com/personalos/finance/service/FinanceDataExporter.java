package com.personalos.finance.service;

import com.personalos.export.CsvWriter;
import com.personalos.export.ExportedCsvFile;
import com.personalos.export.ModuleDataExporter;
import com.personalos.finance.model.FinanceCategoryEntity;
import com.personalos.finance.model.FinanceTransactionEntity;
import com.personalos.finance.model.SavingsContributionEntity;
import com.personalos.finance.model.SavingsGoalEntity;
import com.personalos.finance.repository.FinanceCategoryRepository;
import com.personalos.finance.repository.FinanceTransactionRepository;
import com.personalos.finance.repository.SavingsContributionRepository;
import com.personalos.finance.repository.SavingsGoalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class FinanceDataExporter implements ModuleDataExporter {

    private final FinanceCategoryRepository categoryRepository;
    private final FinanceTransactionRepository transactionRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final SavingsContributionRepository savingsContributionRepository;

    @Override
    public List<ExportedCsvFile> exportForUser(UUID userId) {
        Map<UUID, String> categoryNames = categoryRepository.findByUserIdOrderByNameAsc(userId).stream()
                .collect(Collectors.toMap(FinanceCategoryEntity::getId, FinanceCategoryEntity::getName));

        List<FinanceTransactionEntity> txs = transactionRepository
                .findByUserIdOrderByTransactionDateDescCreatedAtDesc(userId);
        List<List<String>> txRows = txs.stream()
                .map(t -> List.of(
                        t.getId().toString(),
                        t.getTransactionDate().toString(),
                        t.getType().name(),
                        t.getTitle(),
                        t.getCategoryId() != null ? categoryNames.getOrDefault(t.getCategoryId(), "") : "",
                        String.valueOf(t.getAmountMinor()),
                        t.getCurrency(),
                        String.valueOf(t.isRecurring()),
                        t.getNote() != null ? t.getNote() : ""
                ))
                .toList();

        List<SavingsGoalEntity> goals = savingsGoalRepository.findByUserIdOrderByCreatedAtAsc(userId);
        Map<UUID, String> goalNames = goals.stream()
                .collect(Collectors.toMap(SavingsGoalEntity::getId, SavingsGoalEntity::getName));
        List<List<String>> goalRows = goals.stream()
                .map(g -> List.of(
                        g.getId().toString(),
                        g.getName(),
                        String.valueOf(g.getTargetAmountMinor()),
                        String.valueOf(g.getMonthlyPlanMinor()),
                        g.getCurrency(),
                        g.getTargetDate() != null ? g.getTargetDate().toString() : ""
                ))
                .toList();

        List<SavingsContributionEntity> contributions = savingsContributionRepository
                .findByUserIdOrderByContributionDateDescCreatedAtDesc(userId);
        List<List<String>> contribRows = contributions.stream()
                .map(c -> List.of(
                        c.getId().toString(),
                        c.getGoalId().toString(),
                        goalNames.getOrDefault(c.getGoalId(), ""),
                        c.getContributionDate().toString(),
                        String.valueOf(c.getAmountMinor()),
                        c.getCurrency(),
                        String.valueOf(c.isConfirmed()),
                        c.getNote() != null ? c.getNote() : ""
                ))
                .toList();

        return List.of(
                new ExportedCsvFile(
                        "finance_transactions.csv",
                        CsvWriter.toCsv(
                                List.of("id", "date", "type", "title", "category", "amount_minor", "currency", "recurring", "note"),
                                txRows
                        )
                ),
                new ExportedCsvFile(
                        "savings_goals.csv",
                        CsvWriter.toCsv(
                                List.of("id", "name", "target_amount_minor", "monthly_plan_minor", "currency", "target_date"),
                                goalRows
                        )
                ),
                new ExportedCsvFile(
                        "savings_contributions.csv",
                        CsvWriter.toCsv(
                                List.of("id", "goal_id", "goal_name", "date", "amount_minor", "currency", "confirmed", "note"),
                                contribRows
                        )
                )
        );
    }
}
