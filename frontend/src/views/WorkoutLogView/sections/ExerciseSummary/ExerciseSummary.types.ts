import type { IExerciseSets } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IExerciseSummaryProps extends IExerciseSets {
  onOpen: () => void
}
