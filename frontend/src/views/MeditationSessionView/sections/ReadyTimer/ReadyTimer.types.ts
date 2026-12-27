import type { IMeditationDay, TTimeOfDay } from '@hooks/useMeditation/useMeditation.types'

export interface IReadyTimerProps {
  entries: IMeditationDay['entries']
  nextTime: TTimeOfDay
  onStart: (timeOfDay: TTimeOfDay) => void
  toPlannedSeconds: (timeOfDay: TTimeOfDay) => number
}
