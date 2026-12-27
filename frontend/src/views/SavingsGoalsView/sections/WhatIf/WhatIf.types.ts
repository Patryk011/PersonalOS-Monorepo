import type { TGoal } from '@hooks/useSavings/useSavings.types'

export interface IWhatIfProps {
  goals: ReadonlyArray<TGoal>
  onUse: (id: string, monthlyPlanMinor: number) => Promise<void>
  startId?: string
  today: Date
}
