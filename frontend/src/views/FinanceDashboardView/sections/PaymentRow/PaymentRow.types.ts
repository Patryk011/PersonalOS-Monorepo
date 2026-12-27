import type { TPaymentState } from '@hooks/usePaymentActions/usePaymentActions.types'

export interface IPaymentRowProps {
  amount: string
  note: string
  onConfirm?: () => void
  state: TPaymentState
  title: string
}
