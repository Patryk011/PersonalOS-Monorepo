import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IWorkoutLedgerProps {
  shownId: string
  workouts: ReadonlyArray<TWorkout>
}
