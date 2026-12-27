import type { TSchemas } from '@api/api.types'

export type TMoney = TSchemas['Money']

export type TCategory = TSchemas['FinanceCategoryResponse']

export type TTransaction = TSchemas['TransactionResponse']

export type TTransactionChange = TSchemas['UpdateTransactionRequest']

export type TTransactionValues = TTransactionChange & { amountMinor: number; date: string; title: string }

export type TSavingsGoal = TSchemas['SavingsGoalResponse']

export type TEntryKind = 'expense' | 'income' | 'savings'

export interface IEntry {
  amount: TMoney
  category: string
  date: string
  id: string
  kind: TEntryKind
  title: string
  transaction?: TTransaction
}

export interface INewExpense {
  amountMinor: number
  categoryId?: string
  categoryName: string
  clientId: string
  date: string
  note: string
}

export interface ITransactionJournal {
  categories: Array<TCategory>
  entries: Array<IEntry>
}
