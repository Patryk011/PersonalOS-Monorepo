import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

const formatList = (names: ReadonlyArray<string>) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]

export const toPercent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0)

export const toBudgetsLead = (budgets: ReadonlyArray<TBudget>, currency: string) => {
  const limited = budgets.filter(({ limit }) => limit.amountMinor > 0)
  const limit = limited.reduce((sum, budget) => sum + budget.limit.amountMinor, 0)
  const spent = limited.reduce((sum, budget) => sum + budget.spent.amountMinor, 0)
  return {
    description: `of ${formatMoney(limit, currency)} in budgets, ${toPercent(spent, limit)}%`,
    title: `${formatMoney(spent, currency)} spent`,
  }
}

export const toOverLimitNote = (budgets: ReadonlyArray<TBudget>) => {
  const over = budgets.filter(({ limit, spent }) => limit.amountMinor > 0 && spent.amountMinor > limit.amountMinor)
  const [first] = over
  if (!first) {
    return undefined
  }
  if (over.length > 1) {
    const names = formatList(over.map(({ categoryName }) => categoryName))
    return `The marks on the ${names} bars are their limits. You can raise a limit or leave it as it is.`
  }
  const limit = formatMoney(first.limit.amountMinor, first.limit.currency)
  return `The mark on the ${first.categoryName} bar is its ${limit} limit. You can raise the limit or leave it as it is.`
}
