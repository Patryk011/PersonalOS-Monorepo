import { useMutation } from '@tanstack/react-query'

import {
  confirmPlannedPayment,
  reopenPlannedPayment,
  skipPlannedPayment,
} from '@api/plannedPayments/plannedPayments.api'

export const usePaymentActions = () => {
  const { mutateAsync: confirmPayment } = useMutation({ mutationFn: confirmPlannedPayment })
  const { mutateAsync: reopenPayment } = useMutation({ mutationFn: reopenPlannedPayment })
  const { mutateAsync: skipPayment } = useMutation({ mutationFn: skipPlannedPayment })

  return { confirmPayment, reopenPayment, skipPayment }
}
