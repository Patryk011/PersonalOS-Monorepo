import type { TSchemas } from '@services/api/api.types'

import type { TTransaction } from '../useTransactions/useTransactions.types'

export type TPayment = TSchemas['PlannedPaymentResponse']

export type TPaymentState = 'confirmed' | 'planned' | 'skipped'

export interface IPaymentRow<TSource> {
  paid?: TTransaction
  payment: TPayment
  source?: TSource
  state: TPaymentState
}

export interface IPaymentValues {
  actualAmountMinor: number
  clientId: string
  paidDate: string
}
