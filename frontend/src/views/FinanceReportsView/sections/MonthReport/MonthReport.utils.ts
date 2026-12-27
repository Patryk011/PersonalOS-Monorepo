import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TMonthTotal } from '@hooks/api/financeReports/useMonthReport/useMonthReport.types'

import { monthReportText } from './MonthReport.consts'
import type { IMonthFigures } from './MonthReport.types'

const toLongMonth = (month: string) => new Date(`${month}-01T00:00`).toLocaleDateString('en-GB', { month: 'long' })

export const isMonthEmpty = ({ plan, total }: IMonthFigures) =>
  [
    total.confirmedExpenses,
    total.confirmedIncome,
    total.confirmedSavings,
    plan?.expenses,
    plan?.income,
    plan?.savings,
  ].every((money) => !money?.amountMinor)

export const toFlows = ({ plan, total }: IMonthFigures) => [
  { actual: total.confirmedIncome, label: monthReportText.income, planned: plan?.income },
  { actual: total.confirmedExpenses, label: monthReportText.expenses, planned: plan?.expenses },
  { actual: total.confirmedSavings, label: monthReportText.savings, planned: plan?.savings },
]

const toRateFact = (label: string, total?: TMonthTotal) => {
  if (!total || total.confirmedIncome.amountMinor === 0) {
    return []
  }
  const { confirmedIncome, confirmedSavings } = total
  const { amountMinor, currency } = confirmedIncome
  const saved = formatAmount(confirmedSavings.amountMinor, currency)
  return [
    {
      label,
      note: `${saved} of ${formatMoney(amountMinor, currency)}`,
      value: `${((confirmedSavings.amountMinor / amountMinor) * 100).toFixed(1)}%`,
    },
  ]
}

export const toEndBalance = ({ isPast, plan, total }: IMonthFigures) =>
  !isPast &&
  plan && {
    amount: formatMoney(
      plan.income.amountMinor - plan.expenses.amountMinor - (plan.savings?.amountMinor ?? 0),
      total.balance.currency,
    ),
    label: `At the end of ${toLongMonth(total.month)}`,
  }

export const toBalance = ({ isPast, total }: IMonthFigures) => ({
  label: isPast ? `At the end of ${toLongMonth(total.month)}` : 'So far',
  value: formatMoney(total.balance.amountMinor, total.balance.currency),
})

export const toRateFacts = ({ isPast, previous, total }: IMonthFigures) => [
  ...toRateFact(isPast ? 'Savings rate' : 'Savings rate so far', total),
  ...toRateFact(`Savings rate in ${previous ? toLongMonth(previous.month) : ''}`, previous),
]
