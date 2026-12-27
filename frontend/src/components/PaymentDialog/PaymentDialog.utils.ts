import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'
import { readMoney } from '@utils/readMoney/readMoney'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'
import type { TPayment } from '@hooks/usePaymentActions/usePaymentActions.types'

import type { TPaymentTexts } from './PaymentDialog.types'

export const toPlanText = ({ dueDate, plannedAmount: { amountMinor, currency } }: TPayment) => {
  const day = new Date(`${dueDate}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  return `Planned: ${formatMoney(amountMinor, currency)} on ${day}. Change anything that was different.`
}

export const toDifference = (amount: string, { plannedAmount: { amountMinor, currency } }: TPayment) => {
  const difference = readMoney(amount, currency) - amountMinor
  if (!difference) {
    return undefined
  }
  return `${formatAmount(Math.abs(difference), currency)} ${difference < 0 ? 'less' : 'more'} than planned`
}

export const toMonthOf = ({ yearMonth }: TPayment, monthsAway = 0) => {
  const [year = 0, month = 1] = yearMonth.split('-').map(Number)
  return new Date(year, month - 1 + monthsAway, 1).toLocaleDateString('en-GB', { month: 'long' })
}

export const toNextText = (payment: TPayment) => {
  const { amountMinor, currency } = payment.plannedAmount
  return `The next one stays planned for ${toMonthOf(payment, 1)}, ${formatMoney(amountMinor, currency)}.`
}

export const validatePayment = (
  { amountMinor, paidDate }: { amountMinor: number; paidDate: string },
  today: string,
  messages: TPaymentTexts,
): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!(amountMinor > 0) && { amount: messages.amountError }),
    ...(paidDate > today && { paidDate: messages.futureError }),
    ...(!paidDate && { paidDate: messages.dateError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
