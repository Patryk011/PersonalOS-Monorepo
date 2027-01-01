import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TGetPushKeyResponse,
  TRemovePushSubscriptionParams,
  TSavePushSubscriptionParams,
} from './pushSubscriptions.api.types'

export const getPushKey = () =>
  axiosInstance.get<TGetPushKeyResponse>('/push-subscriptions').then((response) => response.data)

export const savePushSubscription = (params: TSavePushSubscriptionParams) =>
  axiosInstance.put('/push-subscriptions', params).then(() => undefined)

export const removePushSubscription = (params: TRemovePushSubscriptionParams) =>
  axiosInstance.post('/push-subscriptions/remove', params).then(() => undefined)
