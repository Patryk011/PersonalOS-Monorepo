import type { ITargetDay, TDeloadWeek } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.types'

export interface ILighterWeekProps {
  days: ReadonlyArray<ITargetDay>
  deloadWeek: TDeloadWeek
  onPlan: (plan: Pick<TDeloadWeek, 'weekStart'>) => Promise<unknown>
  thisWeek: Date
}
