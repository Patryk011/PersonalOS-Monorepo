import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export const toMonthNote = ({ contributions, savedAmount: { currency } }: TGoal, month: string) => {
  const sumOf = (isConfirmed: boolean) =>
    contributions
      .filter(({ confirmed, date }) => confirmed === isConfirmed && date.startsWith(month))
      .reduce((sum, { amount }) => sum + amount.amountMinor, 0)
  const [added, planned] = [sumOf(true), sumOf(false)]
  if (added > 0) {
    return `${formatMoney(added, currency)} added this month`
  }
  return planned > 0 ? `${formatMoney(planned, currency)} planned this month` : 'Nothing added this month'
}
