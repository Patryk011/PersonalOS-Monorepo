import type { TTransaction } from '@hooks/useTransactions/useTransactions.types'

export interface IQuickExpenseMessages {
  messages?: {
    loading?: string
  }
}

export interface IQuickExpenseProps extends IQuickExpenseMessages {
  currency: string
  onCancel: () => void
  onSaved: (expense: TTransaction) => void
  today: Date
}
