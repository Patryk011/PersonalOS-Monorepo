import { useMutation, useQuery } from '@tanstack/react-query'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import {
  createRecurringExpense,
  deleteRecurringExpense,
  updateRecurringExpense,
} from '@api/recurringExpenses/recurringExpenses.api'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'

import type { IRecurringExpenseChange, IRecurringExpenseValues } from './useRecurringExpenses.types'
import { loadBills } from './useRecurringExpenses.utils'

export const useRecurringExpenses = (today: Date) => {
  const month = toMonthKey(today)
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => loadBills(month), queryKey: ['bills', month] })
  const actions = usePaymentActions()
  const { mutateAsync: addExpense } = useMutation({
    mutationFn: ({ categoryId, dayOfMonth, expectedAmountMinor, name }: IRecurringExpenseValues) =>
      createRecurringExpense({ categoryId: categoryId || null, dayOfMonth, expectedAmountMinor, name }),
  })
  const { mutateAsync: changeExpense } = useMutation({
    mutationFn: ({ categoryId, dayOfMonth, expectedAmountMinor, id, name }: IRecurringExpenseChange) => {
      const category = categoryId ? { categoryId } : { clearCategory: true }
      return updateRecurringExpense({ ...category, dayOfMonth, expectedAmountMinor, id, name })
    },
  })
  const { mutateAsync: deleteExpense } = useMutation({ mutationFn: deleteRecurringExpense })

  return { ...data, ...actions, addExpense, changeExpense, deleteExpense, hasFailed, retry }
}
