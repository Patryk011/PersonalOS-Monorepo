import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

export interface IWorkoutLedgerProps {
  shownId: string
  workouts: ReadonlyArray<TWorkout>
}
