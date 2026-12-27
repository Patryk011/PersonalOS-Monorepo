import type { TSchemas } from '@api/api.types'

import type { TWorkout, TWorkoutSet } from '@hooks/api/workouts/useWorkouts/useWorkouts.types'

export type TExercise = TSchemas['ExerciseResponse']

export type TSetInput = TSchemas['WorkoutSetInput']

export type TTrainingDay = TSchemas['WeeklyPlanDayDto']

export type TPlannedExercise = TSchemas['PlannedExerciseDto']

export type TPlanItem = TSchemas['PlanItemResponse']

export type TWorkoutMove = TSchemas['MovePlannedWorkoutRequest']

export type TNewExercise = Pick<TExercise, 'bodyweight' | 'name'>

export interface IWorkoutLog {
  active?: TWorkout
  exercises: ReadonlyArray<TExercise>
  plan: ReadonlyArray<TTrainingDay>
  planItems: ReadonlyArray<TPlanItem>
  schedule: ReadonlyArray<TSchemas['FitnessDayScheduleResponse']>
  week: TSchemas['FitnessOverviewResponse']
  workouts: ReadonlyArray<TWorkout>
}

export interface IPlannedWorkout extends Pick<TTrainingDay, 'kind' | 'plannedTime'> {
  day: Date
  daysAhead: number
  exercises: ReadonlyArray<TPlannedExercise>
  last?: TWorkout
  title: string
}

export interface ISetChange {
  change: Partial<TSetInput>
  set: TWorkoutSet
}
