import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

import { monthExpensesText } from './MonthExpenses.consts'

export const toExpensesText = ({ awaitingRecurringExpenses, confirmedExpenses, plannedExpenses }: TFinanceSummary) => {
  const { amountMinor: awaiting, currency } = awaitingRecurringExpenses
  const left = plannedExpenses.amountMinor - confirmedExpenses.amountMinor
  if (plannedExpenses.amountMinor === 0) {
    return monthExpensesText.unplanned
  }
  const leftText =
    left < 0 ? `${formatMoney(-left, currency)} over the plan.` : `${formatMoney(left, currency)} of the plan is left.`
  if (awaiting === 0) {
    return leftText
  }
  return awaiting > left
    ? `${leftText} Bills of ${formatMoney(awaiting, currency)} are not confirmed yet.`
    : `${leftText} ${formatMoney(awaiting, currency)} of it is for bills you have not confirmed yet.`
}
