import type { TGoal } from '@hooks/useSavings/useSavings.types'

export interface IGoalProgressProps {
  goals: ReadonlyArray<TGoal>
  month: string
}
