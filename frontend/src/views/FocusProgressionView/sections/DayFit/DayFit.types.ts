import type { ITargetDay } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.types'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import type { TModuleTone } from '@atoms/Icon/Icon.types'

export type TDaySettings = Pick<
  TSettings,
  'enabledModules' | 'focusBreakSeconds' | 'focusWorkSeconds' | 'meditationDurationSeconds'
>

export interface IDayPart {
  name: string
  seconds: number
  tone?: TModuleTone
}

export interface IDayFitProps {
  days: ReadonlyArray<ITargetDay>
  onPeakChange: (peakDaySeconds: null | number) => void
  peakDaySeconds: null | number
  settings: TDaySettings
}
