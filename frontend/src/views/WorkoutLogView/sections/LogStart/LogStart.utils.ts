import { addDays } from '@utils/addDays/addDays'
import { formatDay } from '@utils/formatDay/formatDay'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { IWorkoutLog } from '@hooks/useWorkoutLog/useWorkoutLog.types'
import { isSameName } from '@hooks/useWorkoutLog/useWorkoutLog.utils'
import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

import { mostOptions } from './LogStart.consts'
import type { ILogOption } from './LogStart.types'

type TWorkouts = IWorkoutLog['workouts']

const findLast = (workouts: TWorkouts, name: string) => workouts.find(({ title }) => isSameName(title, name))

const toExerciseCount = (workout?: TWorkout) => {
  if (!workout || workout.exerciseCount === 0) {
    return ''
  }
  return `, ${workout.exerciseCount} ${workout.exerciseCount === 1 ? 'exercise' : 'exercises'}`
}

const toWhen = (day: Date, daysAhead: number) => {
  const names = ['Planned today', 'Planned tomorrow']
  return names[daysAhead] ?? `Planned ${day.toLocaleDateString('en-GB', { weekday: 'long' })}`
}

export const toLogOptions = (
  { plan, workouts }: Pick<IWorkoutLog, 'plan' | 'workouts'>,
  today: Date,
): ReadonlyArray<ILogOption> => {
  const planned = Array.from({ length: 7 }, (_, daysAhead) => addDays(today, daysAhead)).flatMap((day, daysAhead) =>
    plan.flatMap(({ dayOfWeek, kind, workoutTitle }) => {
      const last = findLast(workouts, workoutTitle ?? '')
      const isDone = last?.date === toIsoDay(day)
      return workoutTitle && !isDone && dayOfWeek === (day.getDay() || 7)
        ? [{ detail: `${toWhen(day, daysAhead)}${toExerciseCount(last)}`, kind, title: workoutTitle }]
        : []
    }),
  )
  const done = workouts
    .filter(({ kind }) => kind === 'STRENGTH')
    .map((workout) => ({
      detail: `Last done ${new Date(`${workout.date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}${toExerciseCount(workout)}`,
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
    .map(({ title }) => findLast(workouts, title))
    .find((workout) => workout && workout.exerciseCount > 0)
  return last && { day: formatDay(new Date(`${last.date}T00:00`)), title: last.title }
}
