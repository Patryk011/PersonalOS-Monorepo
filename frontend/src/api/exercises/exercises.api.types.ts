import type { paths } from '@api/schema'

export type TGetExercisesResponse =
  paths['/api/v1/fitness/exercises']['get']['responses']['200']['content']['application/json']

export type TCreateExerciseParams =
  paths['/api/v1/fitness/exercises']['post']['requestBody']['content']['application/json']

export type TCreateExerciseResponse =
  paths['/api/v1/fitness/exercises']['post']['responses']['200']['content']['application/json']

export type TGetExerciseProgressParams = paths['/api/v1/fitness/exercises/{id}/progress']['get']['parameters']['path'] &
  NonNullable<paths['/api/v1/fitness/exercises/{id}/progress']['get']['parameters']['query']>

export type TGetExerciseProgressResponse =
  paths['/api/v1/fitness/exercises/{id}/progress']['get']['responses']['200']['content']['application/json']

export type TGetLastSetsParams = paths['/api/v1/fitness/exercises/{id}/last-sets']['get']['parameters']['path']

export type TGetLastSetsResponse =
  paths['/api/v1/fitness/exercises/{id}/last-sets']['get']['responses']['200']['content']['application/json']
