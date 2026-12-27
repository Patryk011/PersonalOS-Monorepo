import type { TFinanceSummary } from '../useFinanceSummary/useFinanceSummary.types'
import type { IMonthPlan } from './useMonthReport.types'

export const toMonthPlan = (
  { plannedExpenses, plannedIncome, savingsGoals }: TFinanceSummary,
  isPast: boolean,
): IMonthPlan | undefined => {
  if (isPast && plannedExpenses.amountMinor === 0 && plannedIncome.amountMinor === 0) {
    return undefined
  }
  const savings = {
    amountMinor: savingsGoals.reduce((sum, { monthlyPlan }) => sum + monthlyPlan.amountMinor, 0),
    currency: plannedIncome.currency,
  }
  return { expenses: plannedExpenses, income: plannedIncome, savings: isPast ? undefined : savings }
}
