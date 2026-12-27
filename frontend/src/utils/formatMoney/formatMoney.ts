import { formatAmount } from '../formatAmount/formatAmount'

export const formatMoney = (amountMinor: number, currency: string) =>
  `${formatAmount(amountMinor, currency)} ${currency}`
