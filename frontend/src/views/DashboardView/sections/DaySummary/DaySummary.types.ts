import type { TDashboard } from '@hooks/useDashboard/useDashboard.types'

import type { IPaymentDialogProps } from '@components/PaymentDialog/PaymentDialog.types'

export interface IDaySummaryProps extends Pick<IPaymentDialogProps, 'onConfirm' | 'onSkip'> {
  dashboard: TDashboard
}
