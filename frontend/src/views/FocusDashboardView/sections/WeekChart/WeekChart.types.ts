import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

export interface IWeekChartProps {
  progress: Pick<IFocusProgress, 'days' | 'today' | 'weekActualSeconds' | 'weekPlannedSeconds'>
}
