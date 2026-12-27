import { findMonthStart } from '@utils/findMonthStart/findMonthStart'
import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import type { IForecast, TGoal } from './useSavings.types'

const longestForecastMonths = 1200

export const toRemainingMinor = ({ savedAmount, targetAmount }: TGoal) =>
  Math.max(targetAmount.amountMinor - savedAmount.amountMinor, 0)

const findFirstMonth = ({ contributions }: TGoal, today: Date) => {
  const month = toMonthKey(today)
  const isMonthSaved = contributions.some(({ confirmed, date }) => confirmed && date.startsWith(month))
  return findMonthStart(today, isMonthSaved ? 1 : 0)
}

export const toForecast = (goal: TGoal, monthlyMinor: number, today: Date): IForecast | undefined => {
  const count = Math.ceil(toRemainingMinor(goal) / monthlyMinor)
  if (!(monthlyMinor > 0) || count === 0 || count > longestForecastMonths) {
    return undefined
  }
  const first = findFirstMonth(goal, today)
  return { count, first, last: findMonthStart(first, count - 1) }
}
