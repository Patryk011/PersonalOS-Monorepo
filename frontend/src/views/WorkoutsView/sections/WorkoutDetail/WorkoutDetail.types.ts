import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

export interface IWorkoutDetailProps {
  onEdit: () => void
  timeZone: string
  workout: TWorkout
}
