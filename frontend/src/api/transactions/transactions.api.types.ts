import type { paths } from '@api/schema'

export type TGetTransactionsParams = NonNullable<paths['/api/v1/finance/transactions']['get']['parameters']['query']>

export type TGetTransactionsResponse =
  paths['/api/v1/finance/transactions']['get']['responses']['200']['content']['application/json']

export type TCreateTransactionParams =
  paths['/api/v1/finance/transactions']['post']['requestBody']['content']['application/json']

export type TCreateTransactionResponse =
  paths['/api/v1/finance/transactions']['post']['responses']['200']['content']['application/json']

export type TUpdateTransactionParams = paths['/api/v1/finance/transactions/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/finance/transactions/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateTransactionResponse =
  paths['/api/v1/finance/transactions/{id}']['patch']['responses']['200']['content']['application/json']

export type TDeleteTransactionParams = paths['/api/v1/finance/transactions/{id}']['delete']['parameters']['path']
