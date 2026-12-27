import { formatDay } from '@utils/formatDay/formatDay'

import type { IPlannedWorkout } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import { groupSets, toExercisePlan, toSetsPlan } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import type { INextWorkoutProps } from './NextWorkout.types'

export const toNextText = ({
  day,
  daysAhead,
  plannedTime,
}: Pick<IPlannedWorkout, 'day' | 'daysAhead' | 'plannedTime'>) => {
  const when = ['today', 'tomorrow'][daysAhead] ?? `on ${formatDay(day)}`
  return `Next, ${when}${plannedTime ? ` at ${plannedTime}` : ''}`
}

export const toExerciseRows = ({ active, next }: Pick<INextWorkoutProps, 'active' | 'next'>) =>
  !active && next && next.exercises.length > 0
    ? next.exercises.map((exercise) => ({ name: exercise.exerciseName, plan: toExercisePlan(exercise) }))
    : groupSets((active ?? next?.last)?.sets ?? []).map(({ name, sets }) => ({ name, plan: toSetsPlan(sets) }))
