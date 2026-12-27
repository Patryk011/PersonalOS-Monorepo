import type { TPayment } from '@hooks/api/plannedPayments/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts } from './PaymentDialog.types'

const sharedMessages = {
  amount: 'Actual amount',
  amountError: 'Enter an amount above 0',
  back: 'Go back',
  dateError: 'Choose a date',
  futureError: 'Choose today or an earlier day',
  reopen: 'Plan again',
  reopenDescription: 'It will wait for you to confirm it.',
  skip: 'Skip this month',
}

export const paymentDialogMessages: Record<TPayment['sourceType'], TPaymentTexts> = {
  EXPENSE: {
    ...sharedMessages,
    confirm: 'Confirm payment',
    paidOn: 'Paid on',
    skipDescription: 'It will not count as an expense this month.',
  },
  INCOME: {
    ...sharedMessages,
    confirm: 'Confirm income',
    paidOn: 'Received on',
    skipDescription: 'It will not count as income this month.',
  },
}
