import { formatAmount } from '@utils/formatAmount/formatAmount'

import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

export const toBalanceText = ({ confirmedExpenses, confirmedIncome, confirmedSavings }: TFinanceSummary) => {
  const [income, expenses, savings] = [confirmedIncome, confirmedExpenses, confirmedSavings].map(
    ({ amountMinor, currency }) => formatAmount(amountMinor, currency),
  )
  return `${income} income, less ${expenses} expenses and ${savings} savings`
}
