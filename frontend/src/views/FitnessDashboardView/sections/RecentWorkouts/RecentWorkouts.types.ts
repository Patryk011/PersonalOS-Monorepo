import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

export interface IRecentWorkoutsProps {
  workouts: ReadonlyArray<TWorkout>
}
