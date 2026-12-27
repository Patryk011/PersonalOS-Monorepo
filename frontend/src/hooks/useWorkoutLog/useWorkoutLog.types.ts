import type { TSchemas } from '@services/api/api.types'

import type { TWorkout } from '../useWorkouts/useWorkouts.types'

export type TExercise = TSchemas['ExerciseResponse']

export type TSetInput = TSchemas['WorkoutSetInput']

export type TTrainingDay = TSchemas['WeeklyPlanDayDto']

export type TPlanItem = TSchemas['PlanItemResponse']

export type TNewExercise = Pick<TExercise, 'bodyweight' | 'name'>

export interface IWorkoutLog {
  active?: TWorkout
  exercises: ReadonlyArray<TExercise>
  loadPercent: number
  plan: ReadonlyArray<TTrainingDay>
  planItems: ReadonlyArray<TPlanItem>
  workouts: ReadonlyArray<TWorkout>
}
