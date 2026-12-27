import { getCategories } from '@api/categories/categories.api'
import { getSavingsGoals } from '@api/savingsGoals/savingsGoals.api'
import { getTransactions } from '@api/transactions/transactions.api'

import { entryCategories } from './useTransactions.consts'
import type { IEntry, ITransactionJournal, TCategory, TSavingsGoal, TTransaction } from './useTransactions.types'

const toEntry = (transaction: TTransaction): IEntry => {
  const { amount, categoryName, date, id, recurring, title, type } = transaction
  const isIncome = type === 'INCOME'
  const otherCategory = recurring ? entryCategories.recurring : entryCategories.none
  return {
    amount,
    category: isIncome ? entryCategories.income : (categoryName ?? otherCategory),
    date,
    id,
    kind: isIncome ? 'income' : 'expense',
    title,
    transaction,
  }
}

const toSavingsEntries = (goals: ReadonlyArray<TSavingsGoal>, month: string): Array<IEntry> =>
  goals.flatMap(({ contributions, name }) =>
    contributions
      .filter(({ confirmed, date }) => confirmed && date.startsWith(month))
      .map(({ amount, date, id }) => ({
        amount,
        category: entryCategories.savings,
        date,
        id,
        kind: 'savings' as const,
        title: name,
      })),
  )

export const toEntries = (
  transactions: ReadonlyArray<TTransaction>,
  goals: ReadonlyArray<TSavingsGoal>,
  month: string,
): Array<IEntry> =>
  [...transactions.map(toEntry), ...toSavingsEntries(goals, month)].toSorted((first, second) =>
    second.date.localeCompare(first.date),
  )

export const toRecentCategories = (
  categories: ReadonlyArray<TCategory>,
  transactions: ReadonlyArray<TTransaction>,
): Array<TCategory> => {
  const recentIds = [...new Set(transactions.map(({ categoryId }) => categoryId))]
  const findPlace = ({ id }: TCategory) => (recentIds.includes(id) ? recentIds.indexOf(id) : recentIds.length)
  return categories.toSorted((first, second) => findPlace(first) - findPlace(second))
}

export const findCategory = (
  categories: ReadonlyArray<TCategory>,
  { categoryId, categoryName }: { categoryId?: string; categoryName: string },
) =>
  categories.find(({ id, name }) =>
    categoryId ? id === categoryId : name.toLowerCase() === categoryName.toLowerCase(),
  )

export const loadTransactions = async (month: string): Promise<ITransactionJournal> => {
  const [categories, goals, transactions] = await Promise.all([
    getCategories(),
    getSavingsGoals(),
    getTransactions({ month }),
  ])
  return { categories: toRecentCategories(categories, transactions), entries: toEntries(transactions, goals, month) }
}
