import { isSameName } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.utils'
import type { IExerciseSets } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export const findOpenName = (exercises: ReadonlyArray<IExerciseSets>, chosenName = '') => {
  const chosen = exercises.find(({ name }) => isSameName(name, chosenName))
  const next = exercises.find(({ sets }) => sets.some(({ completed }) => !completed))
  return (chosen ?? next ?? exercises.at(-1))?.name
}
