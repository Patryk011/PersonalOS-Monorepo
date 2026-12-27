import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import type { TWeeklyReview } from '@hooks/useWeeklyReview/useWeeklyReview.types'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { weekNumbersText } from './WeekNumbers.consts'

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
  return { note: done >= planned ? 'Every planned workout done' : undefined, value: `${done} of ${planned}` }
}

export const toOtherFacts = (review: TWeeklyReview, isEnabled: (module: TAppModule) => boolean) => [
  ...(isEnabled('MEDITATION')
    ? [
        {
          label: weekNumbersText.meditation,
          note: `${Math.round(review.meditationActualSeconds / 60)} min`,
          value: `${review.meditationCompletedSessions} of ${review.meditationPlannedSlots} sessions`,
        },
      ]
    : []),
  ...(isEnabled('FITNESS')
    ? [{ label: weekNumbersText.workouts, ...toWorkoutFact(review.workoutsCompleted, review.workoutsPlanned) }]
    : []),
  ...(isEnabled('FINANCE')
    ? [
        { amount: review.confirmedExpenses, label: weekNumbersText.expenses },
        { amount: review.confirmedIncome, label: weekNumbersText.income },
        { amount: review.confirmedSavings, label: weekNumbersText.savings },
      ].map(({ amount, label }) => ({ label, value: formatMoney(amount.amountMinor, amount.currency) }))
    : []),
]
