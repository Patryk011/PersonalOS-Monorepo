import type { IPlannedWorkout, TWorkoutMove } from '@hooks/useWorkoutLog/useWorkoutLog.types'

export interface IMoveDialogProps {
  isOpen: boolean
  onClose: () => void
  onMove: (move: TWorkoutMove) => Promise<void>
  today: string
  workout: IPlannedWorkout
}
