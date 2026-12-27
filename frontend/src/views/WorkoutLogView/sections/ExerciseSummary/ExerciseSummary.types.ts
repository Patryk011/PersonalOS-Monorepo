import type { IExerciseSets } from '@hooks/useWorkouts/useWorkouts.types'

export interface IExerciseSummaryProps extends IExerciseSets {
  onOpen: () => void
}
