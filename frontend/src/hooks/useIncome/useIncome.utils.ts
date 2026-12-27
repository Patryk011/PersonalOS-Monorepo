import type { TTransaction } from '../useTransactions/useTransactions.types'
import type { TIncomeRow } from './useIncome.types'

export const findIrregular = (rows: ReadonlyArray<TIncomeRow>, transactions: ReadonlyArray<TTransaction>) =>
  transactions.filter(({ id }) => rows.every(({ payment }) => payment.confirmedTransactionId !== id))
