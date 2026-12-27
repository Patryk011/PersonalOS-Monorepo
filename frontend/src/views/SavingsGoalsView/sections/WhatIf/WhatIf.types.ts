import type { IGoalChange, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export interface IWhatIfProps {
  goals: ReadonlyArray<TGoal>
  onUse: (plan: Pick<IGoalChange, 'id' | 'monthlyPlanMinor'>) => Promise<unknown>
  startId?: string
  today: Date
}
