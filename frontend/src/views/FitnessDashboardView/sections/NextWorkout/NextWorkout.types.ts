import type { IPlannedWorkout } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import type { TWorkout } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface INextWorkoutProps {
  active?: TWorkout
  next?: IPlannedWorkout
  onMove: () => void
  onStart: (title: string) => void
  timeZone: string
}
