import type { TDashboard } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

import type { IPaymentDialogProps } from '@organisms/PaymentDialog/PaymentDialog.types'

export interface INextPaymentProps extends Pick<IPaymentDialogProps, 'onConfirm' | 'onSkip' | 'today'> {
  nextPayment: TDashboard['nextPayment']
}
