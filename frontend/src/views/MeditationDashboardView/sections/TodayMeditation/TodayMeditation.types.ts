import type { IMeditationData, IMeditationDay, TTimeOfDay } from '@hooks/useMeditation/useMeditation.types'

export interface ITodayMeditationProps {
  entries: IMeditationDay['entries']
  nextTime: TTimeOfDay
  overview: Pick<IMeditationData['overview'], 'today'>
  runningTime?: TTimeOfDay
}
