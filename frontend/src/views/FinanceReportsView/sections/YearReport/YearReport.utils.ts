import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TYearReport } from '@hooks/api/financeReports/useYearReport/useYearReport.types'

import { yearReportText } from './YearReport.consts'

export const isYearEmpty = ({ totalExpenses, totalIncome, totalSavings }: TYearReport) =>
  [totalExpenses, totalIncome, totalSavings].every(({ amountMinor }) => amountMinor === 0)

export const toYearFacts = ({ savingsRatePercent, totalExpenses, totalIncome, totalSavings }: TYearReport) => [
  { label: yearReportText.income, value: formatMoney(totalIncome.amountMinor, totalIncome.currency) },
  { label: yearReportText.expenses, value: formatMoney(totalExpenses.amountMinor, totalExpenses.currency) },
  { label: yearReportText.savings, value: formatMoney(totalSavings.amountMinor, totalSavings.currency) },
  { label: yearReportText.savingsRate, value: `${savingsRatePercent.toFixed(1)}%` },
]

export const toHighestText = ({ months }: TYearReport) => {
  const highest = months.toSorted(
    (first, second) => second.confirmedExpenses.amountMinor - first.confirmedExpenses.amountMinor,
  )[0]
  if (!highest || highest.confirmedExpenses.amountMinor === 0) {
    return undefined
  }
  const month = new Date(`${highest.month}-01T00:00`).toLocaleDateString('en-GB', { month: 'long' })
  const { amountMinor, currency } = highest.confirmedExpenses
  return `${month} was the highest month, with ${formatMoney(amountMinor, currency)}.`
}
