import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'
import { toPaymentState } from '@hooks/usePaymentActions/usePaymentActions.utils'
import type { TTransaction } from '@hooks/useTransactions/useTransactions.types'

const notes = { confirmed: 'Received', planned: 'Planned for', skipped: 'Skipped,' }

export const toIncomeItem = (payment: TPayment, received: ReadonlyArray<TTransaction>) => {
  const state = toPaymentState(payment)
  const paid = received.find(({ id }) => id === payment.confirmedTransactionId)
  const { amountMinor, currency } = paid?.amount ?? payment.plannedAmount
  return {
    amount: formatMoney(amountMinor, currency),
    note: `${notes[state]} ${formatShortDay(new Date(`${paid?.date ?? payment.dueDate}T00:00`))}`,
    state,
    title: payment.title,
  }
}
