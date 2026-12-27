import type { TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export interface IGoalProgressProps {
  goals: ReadonlyArray<TGoal>
  month: string
}
