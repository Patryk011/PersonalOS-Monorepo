import type { TSchemas } from '@services/api/api.types'

import type { TExercise, TTrainingDay } from '../useWorkoutLog/useWorkoutLog.types'

export type TTrainingWeek = Pick<
  TSchemas['FitnessOverviewResponse'],
  'deloadWeek' | 'weekFrom' | 'weekLoadPercent' | 'weekSchedule' | 'weekTo'
>

export interface ITrainingCalendar {
  exercises: ReadonlyArray<TExercise>
  plan: ReadonlyArray<TTrainingDay>
  weeks: ReadonlyArray<TTrainingWeek>
}
