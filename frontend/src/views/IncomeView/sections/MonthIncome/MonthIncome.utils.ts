import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TIncomeRow } from '@hooks/api/incomeSources/useIncome/useIncome.types'
import type { TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export const toIncomeLead = (
  { received, rows }: { received: ReadonlyArray<TTransaction>; rows: ReadonlyArray<TIncomeRow> },
  { currency, month }: { currency: string; month: string },
) => {
  const total = received.reduce((sum, { amount }) => sum + amount.amountMinor, 0)
  const planned = rows
    .filter(({ state }) => state !== 'skipped')
    .reduce((sum, { payment }) => sum + payment.plannedAmount.amountMinor, 0)
  return {
    description: `of ${formatMoney(planned, currency)} planned in ${month}`,
    title: `${formatMoney(total, currency)} received`,
  }
}
