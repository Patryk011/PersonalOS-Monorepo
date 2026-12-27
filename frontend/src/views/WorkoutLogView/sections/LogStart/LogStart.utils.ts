import { formatDay } from '@utils/formatDay/formatDay'

import type { IWorkoutLog } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import { findLastWorkout, isSameName, toPlannedWorkouts } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'

import { mostOptions } from './LogStart.consts'
import type { ILogOption } from './LogStart.types'

type TWorkouts = IWorkoutLog['workouts']

const toExerciseCount = (count = 0) => (count > 0 ? `, ${count} ${count === 1 ? 'exercise' : 'exercises'}` : '')

const toWhen = (day: Date, daysAhead: number) => {
  const names = ['Planned today', 'Planned tomorrow']
  return names[daysAhead] ?? `Planned ${day.toLocaleDateString('en-GB', { weekday: 'long' })}`
}

export const toLogOptions = (
  { plan, schedule, workouts }: Pick<IWorkoutLog, 'plan' | 'schedule' | 'workouts'>,
  today: Date,
): ReadonlyArray<ILogOption> => {
  const planned = toPlannedWorkouts({ plan, schedule, workouts }, today).map(
    ({ day, daysAhead, exercises, kind, last, title }) => ({
      detail: `${toWhen(day, daysAhead)}${toExerciseCount(exercises.length || last?.exerciseCount)}`,
      kind,
      title,
    }),
  )
  const done = workouts
    .filter(({ kind }) => kind === 'STRENGTH')
    .map((workout) => ({
      detail: `Last done ${new Date(`${workout.date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}${toExerciseCount(workout.exerciseCount)}`,
      kind: workout.kind,
      title: workout.title,
    }))
  return [...planned, ...done]
    .filter(({ title }, index, options) => options.findIndex((option) => isSameName(option.title, title)) === index)
    .slice(0, mostOptions)
}

export const findRepeat = (options: ReadonlyArray<ILogOption>, workouts: TWorkouts) => {
  const last = options
    .filter(({ kind }) => kind === 'STRENGTH')
    .map(({ title }) => findLastWorkout(workouts, title))
    .find((workout) => workout && workout.exerciseCount > 0)
  return last && { day: formatDay(new Date(`${last.date}T00:00`)), title: last.title }
}
