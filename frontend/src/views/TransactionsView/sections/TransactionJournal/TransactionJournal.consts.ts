import type { TEntryKind } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export const toastSeconds = 10

export const kindNames: Record<TEntryKind, string> = {
  expense: 'Expenses',
  income: 'Income',
  savings: 'Savings',
}

export const transactionJournalText = {
  add: 'Add expense',
  clearFilters: 'Clear filters',
  delete: 'Delete',
  deleteDescription: 'It will be removed from your totals. This cannot be undone.',
  deleteTitle: 'Delete this transaction?',
  editExpense: 'Edit expense',
  editIncome: 'Edit income',
  empty: 'No transactions yet',
  emptyDescription: 'Add an expense when you pay for something. An amount and a category are enough.',
  filters: 'Filters',
  loading: 'Loading your transactions…',
  otherMonth: 'See another month',
  search: 'Search transactions',
  undo: 'Undo',
}
