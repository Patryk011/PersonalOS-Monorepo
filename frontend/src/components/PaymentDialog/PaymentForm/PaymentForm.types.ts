import type { IPaymentValues, TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts } from '../PaymentDialog.types'

export interface IPaymentFormProps {
  onConfirm: (values: IPaymentValues) => Promise<void>
  onSkip: () => void
  payment: TPayment
  text: TPaymentTexts
  today: string
}
