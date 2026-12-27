import type { ISetChange, IWorkoutLog, TNewExercise } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import type { TWorkout, TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface IActiveWorkoutProps extends Pick<IWorkoutLog, 'exercises'> {
  loadPercent: number
  onAddExercise: (exercise: TNewExercise) => Promise<unknown>
  onAddSet: (last: TWorkoutSet) => void
  onChangeSet: (change: ISetChange) => Promise<unknown>
  onDiscard: () => Promise<unknown>
  onFinish: () => void
  onRemoveSet: (set: TWorkoutSet) => void
  onToggleSet: (set: TWorkoutSet) => void
  timeZone: string
  workout: TWorkout
}
