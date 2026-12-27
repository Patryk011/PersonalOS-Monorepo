import type { ReactNode } from 'react'

import type { TCategory, TTransaction, TTransactionChange } from '@hooks/useTransactions/useTransactions.types'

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
  categories: ReadonlyArray<TCategory>
  onSave: (change: TTransactionChange) => Promise<void>
  secondaryAction: ReactNode
  today: string
  transaction: TTransaction
}
