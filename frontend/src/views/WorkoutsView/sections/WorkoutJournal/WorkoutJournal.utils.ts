import { addDays } from '@utils/addDays/addDays'
import { findWeekStart } from '@utils/findWeekStart/findWeekStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

import type { IWorkoutJournalProps } from './WorkoutJournal.types'

export const toWeeksText = (
  workouts: ReadonlyArray<Pick<TWorkout, 'date'>>,
  { today, weekStartsOn }: Pick<IWorkoutJournalProps, 'today' | 'weekStartsOn'>,
) => {
  const weekStart = findWeekStart(today, weekStartsOn)
  const [thisWeek, lastWeek] = [weekStart, addDays(weekStart, -7)].map(toIsoDay)
  const last = workouts.filter(({ date }) => date >= String(lastWeek) && date < String(thisWeek)).length
  const current = workouts.filter(({ date }) => date >= String(thisWeek)).length
  return `${last} ${last === 1 ? 'workout' : 'workouts'} last week, ${current} so far this week.`
}
