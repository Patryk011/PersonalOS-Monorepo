import type { paths } from '@api/schema'

export type TGetCategoriesResponse =
  paths['/api/v1/finance/categories']['get']['responses']['200']['content']['application/json']

export type TCreateCategoryParams =
  paths['/api/v1/finance/categories']['post']['requestBody']['content']['application/json']

export type TCreateCategoryResponse =
  paths['/api/v1/finance/categories']['post']['responses']['200']['content']['application/json']

export type TUpdateCategoryParams = paths['/api/v1/finance/categories/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/finance/categories/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateCategoryResponse =
  paths['/api/v1/finance/categories/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteCategoryParams = paths['/api/v1/finance/categories/{id}']['delete']['parameters']['path']

export type TSaveBudgetParams = paths['/api/v1/finance/budgets']['put']['requestBody']['content']['application/json']
