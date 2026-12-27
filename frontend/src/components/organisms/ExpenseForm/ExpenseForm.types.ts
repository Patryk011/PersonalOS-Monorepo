import type { INewExpense, TCategory } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import type { expenseFormMessages } from './ExpenseForm.messages'

export type TExpenseTexts = typeof expenseFormMessages

export type TExpenseValues = Omit<INewExpense, 'clientId'>

export interface IExpenseFormProps {
  categories: ReadonlyArray<TCategory>
  currency: string
  messages?: Partial<TExpenseTexts>
  onCancel: () => void
  onSave: (expense: INewExpense) => Promise<void>
  today: string
}
