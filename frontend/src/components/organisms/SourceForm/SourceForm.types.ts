import type { ReactNode } from 'react'

import type { TCategory, TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface ISourceFormMessages {
  messages?: {
    amount?: string
    amountError?: string
    category?: string
    day?: string
    dayError?: string
    dayHint?: string
    name?: string
    nameError?: string
    noCategory?: string
    note?: string
  }
}

export interface ISourceValues {
  categoryId: string
  dayOfMonth: number
  expectedAmountMinor: number
  name: string
  note: string
}

export interface ISourceFormProps extends ISourceFormMessages {
  categories?: ReadonlyArray<TCategory>
  currency: string
  hasNote?: boolean
  onSave: (values: ISourceValues) => Promise<void>
  secondaryAction: ReactNode
  source?: {
    categoryId?: null | string
    dayOfMonth: number
    expectedAmount: TMoney
    name: string
    note?: null | string
  }
  submitLabel: string
}
