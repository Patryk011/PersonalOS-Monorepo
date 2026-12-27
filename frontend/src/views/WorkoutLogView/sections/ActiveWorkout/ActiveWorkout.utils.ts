import { isSameName } from '@hooks/useWorkoutLog/useWorkoutLog.utils'
import type { TWorkoutSet } from '@hooks/useWorkouts/useWorkouts.types'

import type { IExerciseSets } from './ActiveWorkout.types'

export const groupSets = (sets: ReadonlyArray<TWorkoutSet>): ReadonlyArray<IExerciseSets> =>
  [...new Set(sets.map(({ exerciseName }) => exerciseName))].map((name) => ({
    name,
    sets: sets
      .filter(({ exerciseName }) => exerciseName === name)
      .toSorted((first, second) => first.setNumber - second.setNumber),
  }))

export const findOpenName = (exercises: ReadonlyArray<IExerciseSets>, chosenName = '') => {
  const chosen = exercises.find(({ name }) => isSameName(name, chosenName))
  const next = exercises.find(({ sets }) => sets.some(({ completed }) => !completed))
  return (chosen ?? next ?? exercises.at(-1))?.name
}
