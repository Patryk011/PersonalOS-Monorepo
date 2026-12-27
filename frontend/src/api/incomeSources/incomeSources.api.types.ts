import type { paths } from '@api/schema'

export type TGetIncomeSourcesResponse =
  paths['/api/v1/finance/income-sources']['get']['responses']['200']['content']['application/json']

export type TCreateIncomeSourceParams =
  paths['/api/v1/finance/income-sources']['post']['requestBody']['content']['application/json']

export type TCreateIncomeSourceResponse =
  paths['/api/v1/finance/income-sources']['post']['responses']['200']['content']['application/json']

export type TUpdateIncomeSourceParams = paths['/api/v1/finance/income-sources/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/finance/income-sources/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateIncomeSourceResponse =
  paths['/api/v1/finance/income-sources/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteIncomeSourceParams = paths['/api/v1/finance/income-sources/{id}']['delete']['parameters']['path']
