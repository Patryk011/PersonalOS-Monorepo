import type { TDashboard } from '@hooks/useDashboard/useDashboard.types'

import type { IPaymentDialogProps } from '@components/PaymentDialog/PaymentDialog.types'

export interface INextPaymentProps extends Pick<IPaymentDialogProps, 'onConfirm' | 'onSkip' | 'today'> {
  nextPayment: TDashboard['nextPayment']
}
