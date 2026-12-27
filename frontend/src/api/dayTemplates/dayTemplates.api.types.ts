import type { paths } from '@api/schema'

export type TGetDayTemplatesResponse =
  paths['/api/v1/day-templates']['get']['responses']['200']['content']['application/json']

export type TCreateDayTemplateParams =
  paths['/api/v1/day-templates']['post']['requestBody']['content']['application/json']

export type TCreateDayTemplateResponse =
  paths['/api/v1/day-templates']['post']['responses']['201']['content']['application/json']

export type TUpdateDayTemplateParams = paths['/api/v1/day-templates/{id}']['put']['parameters']['path'] &
  paths['/api/v1/day-templates/{id}']['put']['requestBody']['content']['application/json']

export type TUpdateDayTemplateResponse =
  paths['/api/v1/day-templates/{id}']['put']['responses']['200']['content']['application/json']

export type TApplyDayTemplateParams = paths['/api/v1/day-templates/{id}/apply']['post']['parameters']['path'] &
  paths['/api/v1/day-templates/{id}/apply']['post']['requestBody']['content']['application/json']

export type TApplyDayTemplateResponse =
  paths['/api/v1/day-templates/{id}/apply']['post']['responses']['200']['content']['application/json']
