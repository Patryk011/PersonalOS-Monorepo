import type { ReactNode } from 'react'

import type {
  TCategory,
  TTransaction,
  TTransactionValues,
} from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface ITransactionFormMessages {
  messages?: {
    amount?: string
    amountError?: string
    category?: string
    date?: string
    dateError?: string
    futureError?: string
    name?: string
    nameError?: string
    noCategory?: string
    save?: string
  }
}

export interface ITransactionValues {
  amountMinor: number
  categoryId: string
  date: string
  title: string
}

export interface ITransactionFormProps extends ITransactionFormMessages {
  categories?: ReadonlyArray<TCategory>
  currency: string
  onSave: (change: TTransactionValues) => Promise<void>
  secondaryAction: ReactNode
  submitLabel?: string
  today: string
  transaction?: TTransaction
  type: TTransaction['type']
}
