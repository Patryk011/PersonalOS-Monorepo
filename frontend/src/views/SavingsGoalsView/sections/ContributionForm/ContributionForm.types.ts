import type { ReactNode } from 'react'

import type { IContributionValues, TContribution, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export interface IContributionFormProps {
  contribution?: TContribution
  goal: TGoal
  onSave: (values: IContributionValues) => Promise<void>
  secondaryAction: ReactNode
  today: string
}
