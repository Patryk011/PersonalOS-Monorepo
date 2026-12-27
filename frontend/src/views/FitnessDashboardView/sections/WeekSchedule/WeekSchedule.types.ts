import type { TTrainingWeek } from '@hooks/useTrainingCalendar/useTrainingCalendar.types'
import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

export interface IWeekScheduleProps {
  today: string
  week: Pick<TTrainingWeek, 'weekSchedule'>
  workouts: ReadonlyArray<TWorkout>
}
