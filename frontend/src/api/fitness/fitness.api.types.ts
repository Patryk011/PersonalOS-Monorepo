import type { paths } from '@api/schema'

export type TGetFitnessSummaryParams = NonNullable<paths['/api/v1/fitness/summary']['get']['parameters']['query']>

export type TGetFitnessSummaryResponse =
  paths['/api/v1/fitness/summary']['get']['responses']['200']['content']['application/json']

export type TGetWeeklyPlanResponse =
  paths['/api/v1/fitness/weekly-plan']['get']['responses']['200']['content']['application/json']

export type TSaveWeeklyPlanParams =
  paths['/api/v1/fitness/weekly-plan']['put']['requestBody']['content']['application/json']

export type TSaveWeeklyPlanResponse =
  paths['/api/v1/fitness/weekly-plan']['put']['responses']['200']['content']['application/json']

export type TMovePlannedWorkoutParams =
  paths['/api/v1/fitness/schedule/move']['post']['requestBody']['content']['application/json']

export type TMovePlannedWorkoutResponse =
  paths['/api/v1/fitness/schedule/move']['post']['responses']['200']['content']['application/json']

export type TCreateDeloadWeekParams =
  paths['/api/v1/fitness/deload-weeks']['post']['requestBody']['content']['application/json']

export type TDeleteDeloadWeekParams =
  paths['/api/v1/fitness/deload-weeks/{weekStartDate}']['delete']['parameters']['path']
