import type { IMeditationData, IMeditationDay } from '@hooks/useMeditation/useMeditation.types'

export interface IWeekMeditationProps {
  days: ReadonlyArray<IMeditationDay>
  overview: Pick<IMeditationData['overview'], 'date' | 'weekActualSeconds' | 'weekCompletedSessions'>
}
