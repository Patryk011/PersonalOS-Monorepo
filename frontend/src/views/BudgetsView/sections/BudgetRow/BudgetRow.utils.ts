import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

export const toRowText = ({ limit, spent }: TBudget) => {
  const { amountMinor: limitMinor, currency } = limit
  const { amountMinor: spentMinor } = spent
  if (limitMinor === 0) {
    return { left: 'No limit', spent: `Spent ${formatAmount(spentMinor, currency)}` }
  }
  return {
    left:
      spentMinor > limitMinor
        ? `${formatMoney(spentMinor - limitMinor, currency)} over the limit`
        : `${formatMoney(limitMinor - spentMinor, currency)} left`,
    percent: `${Math.round((spentMinor / limitMinor) * 100)}%`,
    spent: `Spent ${formatAmount(spentMinor, currency)} of ${formatAmount(limitMinor, currency)}`,
  }
}
