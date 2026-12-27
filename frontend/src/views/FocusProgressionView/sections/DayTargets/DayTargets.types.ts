import type { ITargetDay, TTargetDayKey } from '@hooks/useFocusProgression/useFocusProgression.types'

export interface IDayTargetsProps {
  days: ReadonlyArray<ITargetDay>
  onChange: (key: TTargetDayKey, seconds: number) => void
  workSeconds: number
}
