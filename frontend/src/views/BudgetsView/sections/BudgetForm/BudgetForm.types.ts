import type { ReactNode } from 'react'

import type { IBudgetValues, TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

export interface IBudgetFormProps {
  budget?: TBudget
  currency: string
  month: string
  onSave: (values: IBudgetValues) => Promise<void>
  secondaryAction: ReactNode
  submitLabel: string
}
