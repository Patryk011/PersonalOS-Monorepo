import type { paths } from '@api/schema'

export type TGetPlanItemsParams = NonNullable<paths['/api/v1/plan-items']['get']['parameters']['query']>

export type TGetPlanItemsResponse =
  paths['/api/v1/plan-items']['get']['responses']['200']['content']['application/json']

export type TCreatePlanItemParams = paths['/api/v1/plan-items']['post']['requestBody']['content']['application/json']

export type TCreatePlanItemResponse =
  paths['/api/v1/plan-items']['post']['responses']['201']['content']['application/json']

export type TUpdatePlanItemParams = paths['/api/v1/plan-items/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/plan-items/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdatePlanItemResponse =
  paths['/api/v1/plan-items/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeletePlanItemParams = paths['/api/v1/plan-items/{id}']['delete']['parameters']['path']

export type TImportPlanItemsParams =
  paths['/api/v1/plan-items/import']['post']['requestBody']['content']['application/json']

export type TImportPlanItemsResponse =
  paths['/api/v1/plan-items/import']['post']['responses']['200']['content']['application/json']
