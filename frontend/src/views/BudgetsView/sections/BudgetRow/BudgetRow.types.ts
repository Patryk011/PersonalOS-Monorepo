import type { TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

export interface IBudgetRowProps {
  budget: TBudget
  onEdit: () => void
}
