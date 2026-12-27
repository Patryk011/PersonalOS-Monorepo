import type { ITransactionFormMessages } from './TransactionForm.types'

export const transactionFormMessages: Required<NonNullable<ITransactionFormMessages['messages']>> = {
  amount: 'Amount',
  amountError: 'Enter an amount above 0',
  category: 'Category',
  date: 'Date',
  dateError: 'Choose a date',
  futureError: 'Choose today or an earlier day',
  name: 'Name',
  nameError: 'Enter a name',
  noCategory: 'No category',
  save: 'Save changes',
}
