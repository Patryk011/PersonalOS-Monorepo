import { isSameName } from '@hooks/useWorkoutLog/useWorkoutLog.utils'
import type { IExerciseSets } from '@hooks/useWorkouts/useWorkouts.types'

export const findOpenName = (exercises: ReadonlyArray<IExerciseSets>, chosenName = '') => {
  const chosen = exercises.find(({ name }) => isSameName(name, chosenName))
  const next = exercises.find(({ sets }) => sets.some(({ completed }) => !completed))
  return (chosen ?? next ?? exercises.at(-1))?.name
}
