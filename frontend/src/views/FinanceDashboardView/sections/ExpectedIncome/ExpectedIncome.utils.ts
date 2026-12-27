import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import type { TPayment } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'
import { toPaymentState } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.utils'

const notes = { confirmed: 'Received', planned: 'Planned for', skipped: 'Skipped,' }

export const toIncomeItem = (payment: TPayment) => {
  const state = toPaymentState(payment)
  const { amountMinor, currency } = payment.confirmedAmount ?? payment.plannedAmount
  return {
    amount: formatMoney(amountMinor, currency),
    note: `${notes[state]} ${formatShortDay(new Date(`${payment.confirmedDate ?? payment.dueDate}T00:00`))}`,
    state,
    title: payment.title,
  }
}
