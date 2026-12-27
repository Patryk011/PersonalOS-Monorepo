import type { TTrainingWeek } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.types'

export interface ITrainingWeekProps {
  onToggleDeload: () => void
  today: string
  week: TTrainingWeek
}
