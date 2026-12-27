import type { IWorkoutLog, TTrainingDay } from '@hooks/api/workouts/useWorkoutLog/useWorkoutLog.types'
import type { TWorkoutValues } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export interface ILogStartProps {
  log: IWorkoutLog
  onLogActivity: (activity: TWorkoutValues) => Promise<unknown>
  onRepeat: (title: string) => void
  onStart: (title: string) => void
  onStartEmpty: () => void
  today: Date
}

export interface ILogOption {
  detail: string
  kind: TTrainingDay['kind']
  title: string
}
