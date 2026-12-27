import type { IPaymentValues } from '@hooks/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts, TPlannedPayment } from '../PaymentDialog.types'

export interface IPaymentFormProps {
  onConfirm: (values: IPaymentValues) => Promise<void>
  onSkip: () => void
  payment: TPlannedPayment
  text: TPaymentTexts
  today: string
}
