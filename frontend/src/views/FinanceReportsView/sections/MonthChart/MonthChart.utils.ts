import { countDecimals } from '@utils/countDecimals/countDecimals'

import type { TMoney } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import { monthsOnPhone } from './MonthChart.consts'

export const findPhoneMonths = (lastMonth = 11) => {
  const last = Math.max(lastMonth, monthsOnPhone - 1)
  return { first: last - monthsOnPhone + 1, last }
}

export const toWholeAmount = ({ amountMinor, currency }: TMoney) =>
  Math.round(amountMinor / 10 ** countDecimals(currency)).toLocaleString('en-GB')
