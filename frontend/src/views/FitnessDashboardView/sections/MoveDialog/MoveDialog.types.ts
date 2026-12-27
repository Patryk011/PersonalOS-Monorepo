import type { IPlannedWorkout, TWorkoutMove } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'

export interface IMoveDialogProps {
  isOpen: boolean
  onClose: () => void
  onMove: (move: TWorkoutMove) => Promise<unknown>
  today: string
  workout: IPlannedWorkout
}
