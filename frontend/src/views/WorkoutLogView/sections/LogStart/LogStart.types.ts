import type { IWorkoutLog, TTrainingDay } from '@hooks/useWorkoutLog/useWorkoutLog.types'
import type { TWorkoutValues } from '@hooks/useWorkouts/useWorkouts.types'

export interface ILogStartProps {
  log: IWorkoutLog
  onLogActivity: (activity: TWorkoutValues) => Promise<void>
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
