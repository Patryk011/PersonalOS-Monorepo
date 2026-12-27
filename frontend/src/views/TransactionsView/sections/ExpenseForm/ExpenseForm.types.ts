import type { INewExpense, TCategory } from '@hooks/useTransactions/useTransactions.types'

export type TExpenseValues = Omit<INewExpense, 'clientId'>

export interface IExpenseFormProps {
  categories: ReadonlyArray<TCategory>
  currency: string
  onCancel: () => void
  onSave: (expense: INewExpense) => Promise<void>
  today: string
}
