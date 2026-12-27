import type { paths } from '@api/schema'

export type TGetSavingsGoalsResponse =
  paths['/api/v1/finance/savings-goals']['get']['responses']['200']['content']['application/json']

export type TCreateSavingsGoalParams =
  paths['/api/v1/finance/savings-goals']['post']['requestBody']['content']['application/json']

export type TCreateSavingsGoalResponse =
  paths['/api/v1/finance/savings-goals']['post']['responses']['200']['content']['application/json']

export type TUpdateSavingsGoalParams = paths['/api/v1/finance/savings-goals/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/finance/savings-goals/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateSavingsGoalResponse =
  paths['/api/v1/finance/savings-goals/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteSavingsGoalParams = paths['/api/v1/finance/savings-goals/{id}']['delete']['parameters']['path']

export type TCreateContributionParams =
  paths['/api/v1/finance/savings-goals/{id}/contributions']['post']['parameters']['path'] &
    paths['/api/v1/finance/savings-goals/{id}/contributions']['post']['requestBody']['content']['application/json']

export type TCreateContributionResponse =
  paths['/api/v1/finance/savings-goals/{id}/contributions']['post']['responses']['200']['content']['application/json']

export type TUpdateContributionParams =
  paths['/api/v1/finance/savings-goals/{goalId}/contributions/{id}']['patch']['parameters']['path'] &
    paths['/api/v1/finance/savings-goals/{goalId}/contributions/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateContributionResponse =
  paths['/api/v1/finance/savings-goals/{goalId}/contributions/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteContributionParams =
  paths['/api/v1/finance/savings-contributions/{id}']['delete']['parameters']['path']
