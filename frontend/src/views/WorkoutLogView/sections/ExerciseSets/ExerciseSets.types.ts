import type { TSetInput } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import type { IExerciseSets, TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IExerciseSetsProps extends IExerciseSets {
  onAddSet: (last: TWorkoutSet) => void
  onRemoveSet: (set: TWorkoutSet) => void
  onSaveSet: (set: TWorkoutSet, change: Partial<TSetInput>) => Promise<void>
  onToggleSet: (set: TWorkoutSet) => void
}
