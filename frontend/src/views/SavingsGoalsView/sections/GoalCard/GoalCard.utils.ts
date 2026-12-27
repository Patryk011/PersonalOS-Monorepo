import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'
import { toForecast } from '@hooks/api/savingsGoals/useSavings/useSavings.utils'

export const toLongDay = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const toSavedPercent = ({ savedAmount, targetAmount }: TGoal) =>
  (savedAmount.amountMinor / targetAmount.amountMinor) * 100

export const toGoalText = (goal: TGoal, today: Date) => {
  const { monthlyPlan, savedAmount, targetAmount, targetDate } = goal
  const forecast = toForecast(goal, monthlyPlan.amountMinor, today)
  const month = forecast?.last.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  return [
    `of ${formatMoney(targetAmount.amountMinor, targetAmount.currency)}, ${Math.round(toSavedPercent(goal))}%.`,
    savedAmount.amountMinor >= targetAmount.amountMinor && 'You reached this goal.',
    month && `At ${formatMoney(monthlyPlan.amountMinor, monthlyPlan.currency)} a month you reach it in ${month}.`,
    targetDate && `Your date is ${toLongDay(targetDate)}.`,
  ]
    .filter(Boolean)
    .join(' ')
}
