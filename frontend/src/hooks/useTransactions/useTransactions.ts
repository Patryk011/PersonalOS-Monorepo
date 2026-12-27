import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import { useOptimisticSave } from '../useOptimisticSave/useOptimisticSave'
import type { INewExpense, TTransactionChange } from './useTransactions.types'
import { findCategory, toEntries, toRecentCategories } from './useTransactions.utils'

export const useTransactions = (month: string) => {
  const { save, unsaved } = useOptimisticSave()

  const loadTransactions = async () => {
    const [categories, goals, transactions] = await Promise.all([
      apiRequest('get', '/api/v1/finance/categories'),
      apiRequest('get', '/api/v1/finance/savings-goals'),
      apiRequest('get', '/api/v1/finance/transactions', { month }),
    ])
    return { categories: toRecentCategories(categories, transactions), entries: toEntries(transactions, goals, month) }
  }

  const { data, hasFailed, retry, update } = useLoad(loadTransactions)

  const refresh = () => loadTransactions().then((transactions) => update(() => transactions), retry)

  const addExpense = async ({ categoryId, categoryName, note, ...expense }: INewExpense) => {
    const known = findCategory(data?.categories ?? [], { categoryId, categoryName })
    const category = known ?? (await apiRequest('post', '/api/v1/finance/categories', { name: categoryName }))
    if (!known) {
      update((current) => ({ ...current, categories: [category, ...current.categories] }))
    }
    const added = await apiRequest('post', '/api/v1/finance/transactions', {
      ...expense,
      categoryId: category.id,
      title: note || category.name,
      type: 'EXPENSE',
    })
    await refresh()
    return added
  }

  const changeTransaction = async (id: string, change: TTransactionChange) => {
    await apiRequest('patch', '/api/v1/finance/transactions/{id}', change, id)
    await refresh()
  }

  const deleteTransaction = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/transactions/{id}', undefined, id)
    await refresh()
  }

  const undoExpense = (id: string) =>
    save({
      request: () => apiRequest('delete', '/api/v1/finance/transactions/{id}', undefined, id),
      show: () => update((current) => ({ ...current, entries: current.entries.filter((entry) => entry.id !== id) })),
      undo: refresh,
    })

  return { ...data, addExpense, changeTransaction, deleteTransaction, hasFailed, retry, undoExpense, unsaved }
}
