import { toDayState } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.utils'
import { toWorkoutLength } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import type { IWeekScheduleProps } from './WeekSchedule.types'

type TDay = IWeekScheduleProps['week']['weekSchedule'][number]

export const toDayDetail = (
  { date, summary }: TDay,
  { today, workouts }: Pick<IWeekScheduleProps, 'today' | 'workouts'>,
) => {
  const { kind, label } = toDayState(summary, date < today)
  const done = workouts.find(({ id }) => id === summary.completedWorkoutId)
  if (done) {
    return `Actual ${toWorkoutLength(done)}`
  }
  return kind === 'planned' && summary.status === 'PLANNED' && summary.plannedTime
    ? `${label} ${summary.plannedTime}`
    : label
}
