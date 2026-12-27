import type { IEntry, TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface ITransactionLedgerProps {
  entries: ReadonlyArray<IEntry>
  onEdit: (transaction: TTransaction) => void
  today: string
}
