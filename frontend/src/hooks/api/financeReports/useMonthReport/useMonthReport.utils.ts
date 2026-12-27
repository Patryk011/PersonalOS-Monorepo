import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { getCategoryTrends, getFinanceSummary, getYearlyReport } from '@api/financeReports/financeReports.api'

import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

import type { IMonthPlan } from './useMonthReport.types'

const comparedMonths = 4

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

const loadMonth = async (day: Date) => {
  const { months } = await getYearlyReport({ year: day.getFullYear() })
  return months.find(({ month }) => month === toMonthKey(day))
}

export const loadMonthReport = async (day: Date, isPast: boolean) => {
  const month = toMonthKey(day)
  const [total, previous, trends, summary] = await Promise.all([
    loadMonth(day),
    loadMonth(findMonthStart(day, -1)),
    getCategoryTrends({ month, months: comparedMonths }),
    getFinanceSummary({ month }),
  ])
  return { plan: toMonthPlan(summary, isPast), previous, total, trends }
}
