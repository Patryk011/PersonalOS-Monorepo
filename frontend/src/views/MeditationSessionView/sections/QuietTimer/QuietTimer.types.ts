import type { IMeditationTimer } from '@hooks/useMeditation/useMeditation.types'

export interface IQuietTimerProps {
  onEnd: () => void
  onPause: () => void
  onResume: () => void
  timer: IMeditationTimer
}
