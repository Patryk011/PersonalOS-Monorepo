import { getIncomeSources } from '@api/incomeSources/incomeSources.api'
import { getPlannedPayments } from '@api/plannedPayments/plannedPayments.api'
import { getTransactions } from '@api/transactions/transactions.api'

import { toPaymentRows } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.utils'
import type { TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import type { TIncomeRow } from './useIncome.types'

export const findIrregular = (rows: ReadonlyArray<TIncomeRow>, transactions: ReadonlyArray<TTransaction>) =>
  transactions.filter(({ id }) => rows.every(({ payment }) => payment.confirmedTransactionId !== id))

export const loadIncome = async (month: string) => {
  const [sources, payments, received] = await Promise.all([
    getIncomeSources(),
    getPlannedPayments({ month }),
    getTransactions({ month, type: 'INCOME' }),
  ])
  const rows = toPaymentRows(
    payments.filter(({ sourceType }) => sourceType === 'INCOME'),
    sources,
  )
  return { irregular: findIrregular(rows, received), received, rows }
}
