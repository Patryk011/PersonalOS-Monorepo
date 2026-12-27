import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { apiRequest } from '@services/api/apiRequest'

import { usePaymentActions } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions'
import { toPaymentRows } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.utils'

import { useLoad } from '../useLoad/useLoad'
import type { IRecurringExpenseValues } from './useRecurringExpenses.types'

export const useRecurringExpenses = (today: Date) => {
  const loadBills = async () => {
    const [categories, sources, payments] = await Promise.all([
      apiRequest('get', '/api/v1/finance/categories'),
      apiRequest('get', '/api/v1/finance/recurring-expenses'),
      apiRequest('get', '/api/v1/finance/planned-payments', { month: toMonthKey(today) }),
    ])
    const bills = payments.filter(({ sourceType }) => sourceType === 'EXPENSE')
    return { bills: toPaymentRows(bills, sources), categories }
  }

  const { data, hasFailed, retry, update } = useLoad(loadBills)

  const refresh = () => loadBills().then((bills) => update(() => bills), retry)

  const actions = usePaymentActions(refresh)

  const addExpense = async ({ categoryId, dayOfMonth, expectedAmountMinor, name }: IRecurringExpenseValues) => {
    await apiRequest('post', '/api/v1/finance/recurring-expenses', {
      categoryId: categoryId || null,
      dayOfMonth,
      expectedAmountMinor,
      name,
    })
    await refresh()
  }

  const changeExpense = async (
    id: string,
    { categoryId, dayOfMonth, expectedAmountMinor, name }: IRecurringExpenseValues,
  ) => {
    const category = categoryId ? { categoryId } : { clearCategory: true }
    const change = { ...category, dayOfMonth, expectedAmountMinor, name }
    await apiRequest('patch', '/api/v1/finance/recurring-expenses/{id}', change, id)
    await refresh()
  }

  const deleteExpense = async (id: string) => {
    await apiRequest('delete', '/api/v1/finance/recurring-expenses/{id}', undefined, id)
    await refresh()
  }

  return { ...data, ...actions, addExpense, changeExpense, deleteExpense, hasFailed, retry }
}
