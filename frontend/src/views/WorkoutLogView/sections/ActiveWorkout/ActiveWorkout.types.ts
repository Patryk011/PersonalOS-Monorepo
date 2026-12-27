import type { IWorkoutLog, TNewExercise, TSetInput } from '@hooks/useWorkoutLog/useWorkoutLog.types'
import type { TWorkout, TWorkoutSet } from '@hooks/useWorkouts/useWorkouts.types'

export interface IActiveWorkoutProps extends Pick<IWorkoutLog, 'exercises' | 'loadPercent'> {
  onAddExercise: (exercise: TNewExercise) => Promise<void>
  onAddSet: (last: TWorkoutSet) => void
  onChangeSet: (set: TWorkoutSet, change: Partial<TSetInput>) => Promise<void>
  onDiscard: () => Promise<void>
  onFinish: () => void
  onRemoveSet: (set: TWorkoutSet) => void
  onToggleSet: (set: TWorkoutSet) => void
  timeZone: string
  workout: TWorkout
}

export interface IExerciseSets {
  name: string
  sets: ReadonlyArray<TWorkoutSet>
}
