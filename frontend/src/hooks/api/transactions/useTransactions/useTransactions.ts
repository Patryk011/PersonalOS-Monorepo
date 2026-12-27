import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { createCategory } from '@api/categories/categories.api'
import {
  createTransaction,
  deleteTransaction as removeTransaction,
  updateTransaction,
} from '@api/transactions/transactions.api'

import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import type { INewExpense, ITransactionJournal } from './useTransactions.types'
import { findCategory, loadTransactions } from './useTransactions.utils'

export const useTransactions = (month: string) => {
  const queryClient = useQueryClient()
  const queryKey = ['transactions', month]
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadTransactions(month), queryKey })
  const { save, unsaved } = useOptimisticSave()

  const show = (next?: ITransactionJournal) => queryClient.setQueryData(queryKey, next)

  const { mutateAsync: addExpense } = useMutation({
    mutationFn: async ({ categoryId, categoryName, note, ...expense }: INewExpense) => {
      const known = findCategory(data?.categories ?? [], { categoryId, categoryName })
      const category = known ?? (await createCategory({ name: categoryName }))
      if (data && !known) {
        show({ ...data, categories: [category, ...data.categories] })
      }
      return createTransaction({
        ...expense,
        categoryId: category.id,
        title: note || category.name,
        type: 'EXPENSE',
      })
    },
  })
  const { mutateAsync: changeTransaction } = useMutation({ mutationFn: updateTransaction })
  const { mutateAsync: deleteTransaction } = useMutation({ mutationFn: removeTransaction })

  const undoExpense = (id: string) =>
    save({
      request: () => removeTransaction({ id }),
      show: () => data && show({ ...data, entries: data.entries.filter((entry) => entry.id !== id) }),
      undo: () => show(data),
    })

  return { ...data, addExpense, changeTransaction, deleteTransaction, hasFailed, retry, undoExpense, unsaved }
}
