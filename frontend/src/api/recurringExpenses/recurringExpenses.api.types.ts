import type { paths } from '@api/schema'

export type TGetRecurringExpensesResponse =
  paths['/api/v1/finance/recurring-expenses']['get']['responses']['200']['content']['application/json']

export type TCreateRecurringExpenseParams =
  paths['/api/v1/finance/recurring-expenses']['post']['requestBody']['content']['application/json']

export type TCreateRecurringExpenseResponse =
  paths['/api/v1/finance/recurring-expenses']['post']['responses']['200']['content']['application/json']

export type TUpdateRecurringExpenseParams =
  paths['/api/v1/finance/recurring-expenses/{id}']['patch']['parameters']['path'] &
    paths['/api/v1/finance/recurring-expenses/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateRecurringExpenseResponse =
  paths['/api/v1/finance/recurring-expenses/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteRecurringExpenseParams =
  paths['/api/v1/finance/recurring-expenses/{id}']['delete']['parameters']['path']
