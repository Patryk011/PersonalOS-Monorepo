import type { TSchemas } from '@services/api/api.types'

export type TPayment = TSchemas['PlannedPaymentResponse']

export type TPaymentState = 'confirmed' | 'planned' | 'skipped'

export interface IPaymentRow<TSource> {
  payment: TPayment
  source?: TSource
  state: TPaymentState
}

export interface IPaymentValues {
  actualAmountMinor: number
  clientId: string
  paidDate: string
}
