import type { ReactNode } from 'react'

import type { IPaymentValues } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts, TPlannedPayment } from '../PaymentDialog.types'

export interface IPaymentFormProps {
  onConfirm: (values: IPaymentValues) => Promise<unknown>
  payment: TPlannedPayment
  secondaryAction: ReactNode
  text: TPaymentTexts
  today: string
}
