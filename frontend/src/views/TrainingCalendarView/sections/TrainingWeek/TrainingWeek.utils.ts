import { formatDayRange } from '@utils/formatDayRange/formatDayRange'

import type { TTrainingWeek } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.types'
import { countWorkouts } from '@hooks/api/fitness/useTrainingCalendar/useTrainingCalendar.utils'

export const toWeekHeading = (
  { deloadWeek, weekFrom, weekTo }: Pick<TTrainingWeek, 'deloadWeek' | 'weekFrom' | 'weekTo'>,
  today: string,
) =>
  [
    formatDayRange(new Date(`${weekFrom}T00:00`), new Date(`${weekTo}T00:00`), 'long'),
    weekFrom <= today && today <= weekTo && 'this week',
    deloadWeek && 'deload week',
  ]
    .filter(Boolean)
    .join(', ')

export const toWeekNote = ({
  deloadWeek,
  weekLoadPercent,
  weekSchedule,
}: Pick<TTrainingWeek, 'deloadWeek' | 'weekLoadPercent' | 'weekSchedule'>) => {
  const { recovery, workouts } = countWorkouts(weekSchedule)
  const workoutText = `${workouts} ${workouts === 1 ? 'workout' : 'workouts'}`
  return deloadWeek
    ? `Same ${workoutText} with about ${weekLoadPercent}% of the usual weight. You still train.`
    : `${workoutText}, ${recovery} recovery ${recovery === 1 ? 'day' : 'days'}`
}
