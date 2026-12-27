import type { TEntryKind } from '@hooks/api/transactions/useTransactions/useTransactions.types'

export interface IFilters {
  categoryId?: string
  kind?: TEntryKind
  month?: string
  query?: string
}

export interface IFilterChip {
  label: string
  name: keyof IFilters
}

export interface ITransactionJournalProps {
  currency: string
  filters: IFilters
  month: string
  onFilter: (filters: IFilters) => void
  today: Date
}
