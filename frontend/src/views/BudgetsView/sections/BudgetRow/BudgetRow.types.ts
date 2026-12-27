import type { TBudget } from '@hooks/useBudgets/useBudgets.types'

export interface IBudgetRowProps {
  budget: TBudget
  onEdit: () => void
}
