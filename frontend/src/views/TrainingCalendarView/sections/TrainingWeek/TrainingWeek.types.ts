import type { TTrainingWeek } from '@hooks/useTrainingCalendar/useTrainingCalendar.types'

export interface ITrainingWeekProps {
  onToggleDeload: () => void
  today: string
  week: TTrainingWeek
}
