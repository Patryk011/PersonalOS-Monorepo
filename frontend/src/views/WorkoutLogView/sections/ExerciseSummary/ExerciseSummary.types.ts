import type { IExerciseSets } from '../ActiveWorkout/ActiveWorkout.types'

export interface IExerciseSummaryProps extends IExerciseSets {
  onOpen: () => void
}
