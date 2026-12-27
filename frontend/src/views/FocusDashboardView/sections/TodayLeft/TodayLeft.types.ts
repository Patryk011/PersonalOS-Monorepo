import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

export interface ITodayLeftProps {
  progress: Pick<IFocusProgress, 'todayActualSeconds' | 'todayPlannedSeconds'>
}
