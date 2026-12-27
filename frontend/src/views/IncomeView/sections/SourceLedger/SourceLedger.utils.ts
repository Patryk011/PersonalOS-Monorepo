import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export const toFact = ({ amountMinor, currency }: TMoney, date: string) => ({
  amount: formatMoney(amountMinor, currency),
  day: new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }),
})
