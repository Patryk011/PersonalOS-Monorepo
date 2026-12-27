import type { TFinanceSummary } from '../useFinanceSummary/useFinanceSummary.types'
import type { IMonthPlan } from './useMonthReport.types'

export const toMonthPlan = ({ plannedExpenses, plannedIncome, savingsGoals }: TFinanceSummary): IMonthPlan => ({
  expenses: plannedExpenses,
  income: plannedIncome,
  savings: {
    amountMinor: savingsGoals.reduce((sum, { monthlyPlan }) => sum + monthlyPlan.amountMinor, 0),
    currency: plannedIncome.currency,
  },
})
