import type { TTrainingWeek } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.types'
import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IWeekScheduleProps {
  today: string
  week: Pick<TTrainingWeek, 'weekSchedule'>
  workouts: ReadonlyArray<TWorkout>
}
