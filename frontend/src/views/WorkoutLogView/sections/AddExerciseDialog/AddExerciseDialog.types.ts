import type { TExercise, TNewExercise } from '@hooks/useWorkoutLog/useWorkoutLog.types'

export interface IAddExerciseDialogProps {
  exercises: ReadonlyArray<TExercise>
  isOpen: boolean
  onAdd: (exercise: TNewExercise) => Promise<void>
  onClose: () => void
  usedNames: ReadonlyArray<string>
}
