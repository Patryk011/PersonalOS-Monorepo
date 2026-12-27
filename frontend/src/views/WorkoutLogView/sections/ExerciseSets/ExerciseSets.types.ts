import type { TSetInput } from '@hooks/useWorkoutLog/useWorkoutLog.types'
import type { TWorkoutSet } from '@hooks/useWorkouts/useWorkouts.types'

import type { IExerciseSets } from '../ActiveWorkout/ActiveWorkout.types'

export interface IExerciseSetsProps extends IExerciseSets {
  onAddSet: (last: TWorkoutSet) => void
  onRemoveSet: (set: TWorkoutSet) => void
  onSaveSet: (set: TWorkoutSet, change: Partial<TSetInput>) => Promise<void>
  onToggleSet: (set: TWorkoutSet) => void
}
