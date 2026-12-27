import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { IBill } from '@hooks/useRecurringExpenses/useRecurringExpenses.types'

const addUp = (bills: ReadonlyArray<IBill>) =>
  bills.reduce((sum, { payment }) => sum + payment.plannedAmount.amountMinor, 0)

export const toBillsLead = (bills: ReadonlyArray<IBill>, currency: string) => {
  const waiting = addUp(bills.filter(({ state }) => state === 'planned'))
  const confirmed = addUp(bills.filter(({ state }) => state === 'confirmed'))
  return {
    description: `${formatMoney(confirmed, currency)} of ${formatMoney(confirmed + waiting, currency)} planned is confirmed`,
    title: `${formatMoney(waiting, currency)} to confirm`,
  }
}
