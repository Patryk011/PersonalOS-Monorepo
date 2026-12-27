import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IRecentWorkoutsProps {
  workouts: ReadonlyArray<TWorkout>
}
