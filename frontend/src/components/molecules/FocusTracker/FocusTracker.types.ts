import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

import type { levels } from './FocusTracker.consts'

export type TLevel = (typeof levels)[number]

export interface IFocusTrackerProps extends Pick<IFocusProgress, 'days' | 'today'> {
  isYear?: boolean
  outlinedDate: string
}
