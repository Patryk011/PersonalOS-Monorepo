import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TWeeklyReview } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview.types'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { weekNumbersText } from './WeekNumbers.consts'
import type { TExpenses, TIncome, TOtherNumbers } from './WeekNumbers.types'

export const toFocusText = ({
  focusActualSeconds,
  focusCompletedSessions,
  focusPlannedSeconds,
}: Pick<TWeeklyReview, 'focusActualSeconds' | 'focusCompletedSessions' | 'focusPlannedSeconds'>) => {
  const actual = formatDuration(focusActualSeconds)
  const total = focusPlannedSeconds > 0 ? `${actual} of ${formatDuration(focusPlannedSeconds)} planned` : actual
  if (focusCompletedSessions === 0) {
    return `${total}.`
  }
  const sessions = focusCompletedSessions === 1 ? '1 session' : `${focusCompletedSessions} sessions`
  const average = Math.round(focusActualSeconds / 7 / 60) * 60
  return `${total}, in ${sessions}. That is ${formatDuration(average)} a day on average.`
}

export const toFocusColumns = ({ focusDailyStats }: Pick<TWeeklyReview, 'focusDailyStats'>) =>
  focusDailyStats.map(({ actualSeconds, date, plannedSeconds }) => ({
    actual: actualSeconds,
    id: date,
    label: new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'short' }),
    planned: plannedSeconds,
    value: formatDuration(actualSeconds),
  }))

const toWorkoutFact = (done: number, planned: number) => {
  if (planned === 0) {
    return { note: 'Nothing planned', value: String(done) }
  }
  if (done > planned) {
    return { note: `${planned} planned`, value: String(done) }
  }
  return { note: done === planned ? 'Every planned workout done' : undefined, value: `${done} of ${planned}` }
}

const toMeditationFact = (done: number, planned: number, seconds: number) => ({
  note: `${Math.round(seconds / 60)} min`,
  value: planned > 0 ? `${done} of ${planned} sessions` : `${done} ${done === 1 ? 'session' : 'sessions'}`,
})

const toIncomeFact = ({ confirmedIncome, incomeItems }: TIncome) => {
  const [first, ...others] = incomeItems
  if (first && others.length === 0) {
    const day = new Date(`${first.date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
    return {
      note: `${formatMoney(first.amount.amountMinor, first.amount.currency)} on ${day}`,
      value: `${first.title} received`,
    }
  }
  return {
    note: incomeItems.map(({ title }) => title).join(', '),
    value: formatMoney(confirmedIncome.amountMinor, confirmedIncome.currency),
  }
}

const toExpensesFact = ({ confirmedExpenses, largestExpense }: TExpenses) => ({
  note: largestExpense
    ? `${largestExpense.title} is ${formatMoney(largestExpense.amount.amountMinor, largestExpense.amount.currency)} of this`
    : undefined,
  value: formatMoney(confirmedExpenses.amountMinor, confirmedExpenses.currency),
})

export const toOtherFacts = (review: TOtherNumbers, isEnabled: (module: TAppModule) => boolean) => [
  ...(isEnabled('MEDITATION')
    ? [
        {
          label: weekNumbersText.meditation,
          ...toMeditationFact(
            review.meditationCompletedSessions,
            review.meditationPlannedSlots,
            review.meditationActualSeconds,
          ),
        },
      ]
    : []),
  ...(isEnabled('FITNESS')
    ? [{ label: weekNumbersText.workouts, ...toWorkoutFact(review.workoutsCompleted, review.workoutsPlanned) }]
    : []),
  ...(isEnabled('FINANCE')
    ? [
        { label: weekNumbersText.expenses, ...toExpensesFact(review) },
        { label: weekNumbersText.income, ...toIncomeFact(review) },
        {
          label: weekNumbersText.savings,
          value: formatMoney(review.confirmedSavings.amountMinor, review.confirmedSavings.currency),
        },
      ]
    : []),
]
