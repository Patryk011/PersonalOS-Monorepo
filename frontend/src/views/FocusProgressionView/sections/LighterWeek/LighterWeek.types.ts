import type { ITargetDay, TDeloadWeek } from '@hooks/useFocusProgression/useFocusProgression.types'

export interface ILighterWeekProps {
  days: ReadonlyArray<ITargetDay>
  deloadWeek: TDeloadWeek
  onPlan: (weekStart: string) => Promise<void>
  thisWeek: Date
}
