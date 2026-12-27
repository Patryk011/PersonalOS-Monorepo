import type { ReactNode } from 'react'

import type { IPaymentValues } from '@hooks/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts, TPlannedPayment } from '../PaymentDialog.types'

export interface IPaymentFormProps {
  onConfirm: (values: IPaymentValues) => Promise<void>
  payment: TPlannedPayment
  secondaryAction: ReactNode
  text: TPaymentTexts
  today: string
}
