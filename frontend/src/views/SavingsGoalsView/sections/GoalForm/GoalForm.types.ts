import type { ReactNode } from 'react'

import type { IGoalValues, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export interface IGoalFormProps {
  currency: string
  goal?: TGoal
  onSave: (values: IGoalValues) => Promise<void>
  secondaryAction: ReactNode
  submitLabel: string
}
