import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IWorkoutDetailProps {
  onEdit: () => void
  timeZone: string
  workout: TWorkout
}
