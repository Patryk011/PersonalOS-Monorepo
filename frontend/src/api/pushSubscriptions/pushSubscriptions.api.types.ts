import type { paths } from '@api/schema'

export type TGetPushKeyResponse =
  paths['/api/v1/push-subscriptions']['get']['responses']['200']['content']['application/json']

export type TSavePushSubscriptionParams =
  paths['/api/v1/push-subscriptions']['put']['requestBody']['content']['application/json']

export type TRemovePushSubscriptionParams =
  paths['/api/v1/push-subscriptions/remove']['post']['requestBody']['content']['application/json']
