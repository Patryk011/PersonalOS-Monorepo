import type { TSchemas } from '@services/api/api.types'

export type TWorkout = TSchemas['WorkoutResponse']

export type TWorkoutSet = TSchemas['WorkoutSetResponse']

export type TWorkoutChange = TSchemas['UpdateWorkoutRequest']

export type TWorkoutValues = TWorkoutChange & { startTime?: string; title: string }

export interface IExerciseSets {
  name: string
  sets: ReadonlyArray<TWorkoutSet>
}
