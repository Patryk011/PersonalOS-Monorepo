import type { TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface IIrregularIncomeProps {
  month: string
  onEdit: (transaction: TTransaction) => void
  transactions: ReadonlyArray<TTransaction>
}
