import { useMutation, useQuery } from '@tanstack/react-query'

import { createCategory, deleteCategory, saveBudget, updateCategory } from '@api/categories/categories.api'
import { getFinanceSummary } from '@api/financeReports/financeReports.api'

import type { IBudgetChange, IBudgetValues } from './useBudgets.types'

export const useBudgets = (month: string) => {
  const {
    data,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getFinanceSummary({ month }), queryKey: ['finance-summary', month] })
  const { mutateAsync: addBudget } = useMutation({
    mutationFn: ({ limitMinor, name }: IBudgetValues) =>
      createCategory({ monthlyLimitMinor: limitMinor || null, name }),
  })
  const { mutateAsync: changeBudget } = useMutation({
    mutationFn: async ({ budget: { categoryId, categoryName, limit }, limitMinor, name }: IBudgetChange) => {
      if (name !== categoryName) {
        await updateCategory({ id: categoryId, name })
      }
      if (limitMinor !== limit.amountMinor) {
        await saveBudget({ categoryId, limitMinor })
      }
    },
  })
  const { mutateAsync: deleteBudget } = useMutation({ mutationFn: deleteCategory })

  return { addBudget, budgets: data?.categories, changeBudget, deleteBudget, hasFailed, retry }
}
