import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TConfirmPlannedPaymentParams,
  TConfirmPlannedPaymentResponse,
  TGetPlannedPaymentsParams,
  TGetPlannedPaymentsResponse,
  TReopenPlannedPaymentParams,
  TReopenPlannedPaymentResponse,
  TSkipPlannedPaymentParams,
  TSkipPlannedPaymentResponse,
} from './plannedPayments.api.types'

export const getPlannedPayments = (params?: TGetPlannedPaymentsParams) =>
  axiosInstance
    .get<TGetPlannedPaymentsResponse>('/finance/planned-payments', { params })
    .then((response) => response.data)

export const confirmPlannedPayment = ({ id, ...params }: TConfirmPlannedPaymentParams) =>
  axiosInstance
    .post<TConfirmPlannedPaymentResponse>(`/finance/planned-payments/${id}/confirm`, params)
    .then((response) => response.data)

export const skipPlannedPayment = ({ id }: TSkipPlannedPaymentParams) =>
  axiosInstance
    .post<TSkipPlannedPaymentResponse>(`/finance/planned-payments/${id}/skip`)
    .then((response) => response.data)

export const reopenPlannedPayment = ({ id }: TReopenPlannedPaymentParams) =>
  axiosInstance
    .post<TReopenPlannedPaymentResponse>(`/finance/planned-payments/${id}/reopen`)
    .then((response) => response.data)
