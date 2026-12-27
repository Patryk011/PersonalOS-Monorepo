import { formatMoney } from '@utils/formatMoney/formatMoney'
import { toMonthName } from '@utils/toMonthName/toMonthName'

import type { IEntry, TCategory } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import { kindNames } from './TransactionJournal.consts'
import type { IFilterChip, IFilters } from './TransactionJournal.types'

export const filterEntries = (entries: ReadonlyArray<IEntry>, { categoryId, kind, query = '' }: IFilters) => {
  const words = query.trim().toLowerCase()
  return entries.filter(
    (entry) =>
      (!categoryId || entry.transaction?.categoryId === categoryId) &&
      (!kind || entry.kind === kind) &&
      `${entry.title} ${entry.category}`.toLowerCase().includes(words),
  )
}

export const toFilterChips = (
  { categoryId, kind, month }: IFilters,
  categories: ReadonlyArray<TCategory>,
  today: Date,
): Array<IFilterChip> => [
  ...(month ? [{ label: toMonthName(month, today), name: 'month' as const }] : []),
  ...(kind ? [{ label: kindNames[kind], name: 'kind' as const }] : []),
  ...(categoryId
    ? [{ label: categories.find(({ id }) => id === categoryId)?.name ?? '', name: 'categoryId' as const }]
    : []),
]

export const toCountText = (
  entries: ReadonlyArray<IEntry>,
  { filters: { categoryId, kind, query }, place }: { filters: IFilters; place: string },
) => {
  const count = `${entries.length} ${entries.length === 1 ? 'transaction' : 'transactions'} in ${place}`
  const [first] = entries
  const isOneKind = entries.every((entry) => entry.kind === first?.kind)
  if (!first || !isOneKind || !(categoryId || kind || query)) {
    return count
  }
  const total = entries.reduce((sum, { amount }) => sum + amount.amountMinor, 0)
  return `${count}, ${formatMoney(total, first.amount.currency)}`
}
