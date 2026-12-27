import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

export interface IRecentSessionsProps {
  progress: Pick<IFocusProgress, 'recent' | 'today'>
}
