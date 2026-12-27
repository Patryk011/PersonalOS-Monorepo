import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

const toDayAndMonth = (day: Date) => day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })

const findSameDay = (today: Date) => {
  const lastDay = new Date(today.getFullYear(), today.getMonth(), 0)
  return new Date(lastDay.getFullYear(), lastDay.getMonth(), Math.min(today.getDate(), lastDay.getDate()))
}

const toDifferenceText = (difference: number, currency: string) => {
  if (difference === 0) {
    return 'The same'
  }
  return `${formatMoney(Math.abs(difference), currency)} ${difference < 0 ? 'less' : 'more'}`
}

export const toComparison = (
  { confirmedExpenses, previousMonthExpensesToSameDay, previousMonthTotalExpenses }: TFinanceSummary,
  today: Date,
) => {
  const { amountMinor, currency } = confirmedExpenses
  const sameDay = findSameDay(today)
  const month = sameDay.toLocaleDateString('en-GB', { month: 'long' })
  return {
    facts: [
      {
        label: `Spent by ${toDayAndMonth(sameDay)}`,
        value: formatMoney(previousMonthExpensesToSameDay.amountMinor, currency),
      },
      {
        label: `Spent by ${toDayAndMonth(today)}`,
        note: toDifferenceText(amountMinor - previousMonthExpensesToSameDay.amountMinor, currency),
        value: formatMoney(amountMinor, currency),
      },
      { label: `Whole of ${month}`, value: formatMoney(previousMonthTotalExpenses.amountMinor, currency) },
    ],
    title: `Compared with ${month}`,
  }
}
