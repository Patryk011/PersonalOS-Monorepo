import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { IBudgetValues, TBudget } from './useBudgets.types'

export const useBudgets = (month: string) => {
  const loadBudgets = () =>
    apiRequest('get', '/api/v1/finance/summary', { month }).then(({ categories }) => ({ budgets: categories }))

  const { data, hasFailed, retry, update } = useLoad(loadBudgets)

  const refresh = () => loadBudgets().then((budgets) => update(() => budgets), retry)

  const addBudget = async ({ limitMinor, name }: IBudgetValues) => {
    await apiRequest('post', '/api/v1/finance/categories', { monthlyLimitMinor: limitMinor || null, name })
    await refresh()
  }

  const changeBudget = async ({ categoryId, categoryName, limit }: TBudget, { limitMinor, name }: IBudgetValues) => {
    if (name !== categoryName) {
      await apiRequest('patch', '/api/v1/finance/categories/{id}', { name }, categoryId)
    }
    if (limitMinor !== limit.amountMinor) {
      await apiRequest('put', '/api/v1/finance/budgets', { categoryId, limitMinor })
    }
    await refresh()
  }

  const deleteBudget = async (categoryId: string) => {
    await apiRequest('delete', '/api/v1/finance/categories/{id}', undefined, categoryId)
    await refresh()
  }

  return { ...data, addBudget, changeBudget, deleteBudget, hasFailed, retry }
}
