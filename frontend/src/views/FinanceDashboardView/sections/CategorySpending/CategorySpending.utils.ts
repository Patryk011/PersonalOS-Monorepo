import type { TFinanceSummary } from '@hooks/api/financeReports/useFinanceSummary/useFinanceSummary.types'

import { categorySpendingText } from './CategorySpending.consts'

export const toSpending = ({ categories, confirmedExpenses, confirmedRecurringExpenses }: TFinanceSummary) => {
  const spent = categories.map(({ categoryId, categoryName, spent: { amountMinor } }) => ({
    amountMinor,
    id: categoryId,
    name: categoryName,
  }))
  const total = spent.reduce((sum, { amountMinor }) => sum + amountMinor, 0)
  const amountMinor = confirmedExpenses.amountMinor - confirmedRecurringExpenses.amountMinor - total
  return [...spent, { amountMinor, id: 'none', name: categorySpendingText.noCategory }]
    .filter((item) => item.amountMinor > 0)
    .toSorted((first, second) => second.amountMinor - first.amountMinor)
}
