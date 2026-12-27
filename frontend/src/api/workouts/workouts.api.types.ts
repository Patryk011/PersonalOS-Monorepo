import type { paths } from '@api/schema'

export type TGetWorkoutsParams = NonNullable<paths['/api/v1/fitness/workouts']['get']['parameters']['query']>

export type TGetWorkoutsResponse =
  paths['/api/v1/fitness/workouts']['get']['responses']['200']['content']['application/json']

export type TGetWorkoutParams = paths['/api/v1/fitness/workouts/{id}']['get']['parameters']['path']

export type TGetWorkoutResponse =
  paths['/api/v1/fitness/workouts/{id}']['get']['responses']['200']['content']['application/json']

export type TCreateWorkoutParams =
  paths['/api/v1/fitness/workouts']['post']['requestBody']['content']['application/json']

export type TCreateWorkoutResponse =
  paths['/api/v1/fitness/workouts']['post']['responses']['200']['content']['application/json']

export type TUpdateWorkoutParams = paths['/api/v1/fitness/workouts/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/fitness/workouts/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateWorkoutResponse =
  paths['/api/v1/fitness/workouts/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteWorkoutParams = paths['/api/v1/fitness/workouts/{id}']['delete']['parameters']['path']

export type TFinishWorkoutParams = paths['/api/v1/fitness/workouts/{id}/finish']['post']['parameters']['path'] &
  NonNullable<paths['/api/v1/fitness/workouts/{id}/finish']['post']['requestBody']>['content']['application/json']

export type TFinishWorkoutResponse =
  paths['/api/v1/fitness/workouts/{id}/finish']['post']['responses']['200']['content']['application/json']

export type TCreateWorkoutSetParams = paths['/api/v1/fitness/workouts/{id}/sets']['post']['parameters']['path'] &
  paths['/api/v1/fitness/workouts/{id}/sets']['post']['requestBody']['content']['application/json']

export type TCreateWorkoutSetResponse =
  paths['/api/v1/fitness/workouts/{id}/sets']['post']['responses']['200']['content']['application/json']

export type TUpdateWorkoutSetParams =
  paths['/api/v1/fitness/workouts/{id}/sets/{setId}']['patch']['parameters']['path'] &
    paths['/api/v1/fitness/workouts/{id}/sets/{setId}']['patch']['requestBody']['content']['application/json']

export type TUpdateWorkoutSetResponse =
  paths['/api/v1/fitness/workouts/{id}/sets/{setId}']['patch']['responses']['200']['content']['application/json']

export type TDeleteWorkoutSetParams =
  paths['/api/v1/fitness/workouts/{id}/sets/{setId}']['delete']['parameters']['path']

export type TDeleteWorkoutSetResponse =
  paths['/api/v1/fitness/workouts/{id}/sets/{setId}']['delete']['responses']['200']['content']['application/json']
