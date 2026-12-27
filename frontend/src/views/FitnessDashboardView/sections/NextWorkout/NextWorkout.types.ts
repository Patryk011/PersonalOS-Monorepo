import type { IPlannedWorkout } from '@hooks/useWorkoutLog/useWorkoutLog.types'
import type { TWorkout } from '@hooks/useWorkouts/useWorkouts.types'

export interface INextWorkoutProps {
  active?: TWorkout
  next?: IPlannedWorkout
  onMove: () => void
  onStart: (title: string) => void
  timeZone: string
}
