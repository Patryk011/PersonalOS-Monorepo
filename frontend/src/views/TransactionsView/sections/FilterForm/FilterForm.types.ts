import type { TCategory } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import type { IFilters } from '../TransactionJournal/TransactionJournal.types'

export interface IFilterFormProps {
  categories: ReadonlyArray<TCategory>
  filters: IFilters
  onCancel: () => void
  onFilter: (filters: IFilters) => void
  today: Date
}
