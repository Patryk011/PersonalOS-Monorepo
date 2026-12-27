import { toAmountText } from '@utils/toAmountText/toAmountText'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'
import { toMonthName } from '@utils/toMonthName/toMonthName'

import type { IForecast, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

import { whatIfText } from './WhatIf.consts'

export const toSuggestedExtra = ({ monthlyPlan: { amountMinor, currency } }: TGoal) =>
  amountMinor > 0 ? toAmountText(Math.ceil(amountMinor / 2), currency) : ''

const toSoonerText = (months: number) => {
  if (months === 0) {
    return 'the same month as now'
  }
  return `${months} ${months === 1 ? 'month' : 'months'} sooner`
}

export const toAnswer = (next: IForecast | undefined, current: IForecast | undefined, today: Date) => {
  if (!next) {
    return whatIfText.empty
  }
  const month = toMonthName(toMonthKey(next.last), today)
  return current
    ? `You would reach it in ${month}, ${toSoonerText(current.count - next.count)}.`
    : `You would reach it in ${month}.`
}
