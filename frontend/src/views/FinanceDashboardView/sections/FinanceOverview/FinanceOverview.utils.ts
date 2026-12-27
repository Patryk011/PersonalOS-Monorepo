import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

export const isSummaryEmpty = ({
  categories,
  confirmedExpenses,
  confirmedIncome,
  plannedIncomeItems,
  recurringBills,
  savingsGoals,
}: TFinanceSummary) =>
  confirmedExpenses.amountMinor === 0 &&
  confirmedIncome.amountMinor === 0 &&
  [categories, plannedIncomeItems, recurringBills, savingsGoals].every((list) => list.length === 0)
