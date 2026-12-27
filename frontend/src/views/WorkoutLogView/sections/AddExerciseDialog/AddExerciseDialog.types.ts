import type { TExercise, TNewExercise } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'

export interface IAddExerciseDialogProps {
  exercises: ReadonlyArray<TExercise>
  isOpen: boolean
  onAdd: (exercise: TNewExercise) => Promise<unknown>
  onClose: () => void
  usedNames: ReadonlyArray<string>
}
