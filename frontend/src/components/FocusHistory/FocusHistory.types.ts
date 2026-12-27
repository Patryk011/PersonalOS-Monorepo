import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

import type { levels } from './FocusHistory.consts'

export type TLevel = (typeof levels)[number]

export interface IFocusHistoryProps {
  progress: IFocusProgress
}
