import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatMoney } from '@utils/formatMoney/formatMoney'
import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import type { TMonthlyReview } from '@hooks/api/reviews/useMonthlyReview/useMonthlyReview.types'

import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { monthlyReviewText } from './MonthlyReviewView.consts'

type TIsEnabled = (module: TAppModule) => boolean

type TWeek = TMonthlyReview['weeks'][number]

const toLongMonth = (month: string) => new Date(`${month}-01T00:00`).toLocaleDateString('en-GB', { month: 'long' })

const toCount = (count: number, name: string) => `${count} ${count === 1 ? name : `${name}s`}`

export const isMonthEmpty = ({
  recentMonthsFinance,
  totalFocusSeconds,
  totalMeditationSessions,
  workoutsCompleted,
}: TMonthlyReview) =>
  totalFocusSeconds + totalMeditationSessions + workoutsCompleted === 0 &&
  recentMonthsFinance.every(({ confirmedExpenses }) => confirmedExpenses.amountMinor === 0)

export const toLead = (review: TMonthlyReview, isEnabled: TIsEnabled) => {
  const { confirmedExpenses, month, totalFocusSeconds, totalMeditationSessions, weeks, workoutsCompleted } = review
  const totals = [
    isEnabled('FOCUS') && `${formatDuration(totalFocusSeconds)} of focus`,
    isEnabled('MEDITATION') && toCount(totalMeditationSessions, 'meditation session'),
    isEnabled('FITNESS') && toCount(workoutsCompleted, 'workout'),
    isEnabled('FINANCE') && `${formatMoney(confirmedExpenses.amountMinor, confirmedExpenses.currency)} in expenses`,
  ].filter((total) => total !== false)
  const start = new Date(`${month}-01T00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const weekday = new Date(`${weeks[0]?.weekStart}T00:00`).toLocaleDateString('en-GB', { weekday: 'long' })
  const list = new Intl.ListFormat('en-GB').format(totals)
  return `${start}: ${list}. Weekly charts show the ${weekday} each week starts on.`
}

export const toFocusNote = (weeks: ReadonlyArray<TWeek>) => {
  const longest = weeks.toSorted((first, second) => second.focusSeconds - first.focusSeconds)[0]
  if (!longest || longest.focusSeconds === 0) {
    return 'No focus sessions this month.'
  }
  const start = new Date(`${longest.weekStart}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  return `The week of ${start} was the longest, with ${formatDuration(longest.focusSeconds)}.`
}

export const toWorkoutNote = ({
  month,
  workoutsCompleted,
  workoutsPlanned,
}: Pick<TMonthlyReview, 'month' | 'workoutsCompleted' | 'workoutsPlanned'>) => {
  const done = `${toCount(workoutsCompleted, 'workout')} in ${toLongMonth(month)}`
  if (workoutsPlanned === 0) {
    return `${done}, nothing planned.`
  }
  return workoutsCompleted > workoutsPlanned
    ? `${done}, ${workoutsPlanned} planned.`
    : `${workoutsCompleted} of ${toCount(workoutsPlanned, 'workout')} planned in ${toLongMonth(month)} were done.`
}

export const toExpensesNote = (months: TMonthlyReview['recentMonthsFinance']) => {
  const [previous, current] = months.slice(-2)
  if (!previous || !current || previous.confirmedExpenses.amountMinor === 0) {
    return undefined
  }
  const { amountMinor, currency } = current.confirmedExpenses
  const difference = amountMinor - previous.confirmedExpenses.amountMinor
  const [name, previousName] = [current.month, previous.month].map(toLongMonth)
  if (difference === 0) {
    return `${name} was the same as ${previousName}.`
  }
  return `${name} was ${formatMoney(Math.abs(difference), currency)} ${difference > 0 ? 'above' : 'below'} ${previousName}.`
}

const toWeekColumns = (weeks: ReadonlyArray<TWeek>, toColumn: (week: TWeek) => { actual: number; value: string }) =>
  weeks.map((week) => ({
    ...toColumn(week),
    id: week.weekStart,
    label: formatShortDay(new Date(`${week.weekStart}T00:00`)),
  }))

export const toCharts = (review: TMonthlyReview, isEnabled: TIsEnabled) => {
  const { eveningMeditationSessions, month, morningMeditationSessions, recentMonthsFinance, weeks } = review
  return [
    {
      columns: toWeekColumns(weeks, ({ focusSeconds }) => ({
        actual: focusSeconds,
        value: formatDuration(focusSeconds),
      })),
      module: 'FOCUS' as const,
      note: toFocusNote(weeks),
      title: monthlyReviewText.focus,
      tone: 'focus' as const,
    },
    {
      columns: toWeekColumns(weeks, ({ meditationSeconds }) => ({
        actual: meditationSeconds,
        value: `${Math.round(meditationSeconds / 60)} min`,
      })),
      module: 'MEDITATION' as const,
      note: `${morningMeditationSessions} morning and ${eveningMeditationSessions} evening sessions in ${toLongMonth(month)}.`,
      title: monthlyReviewText.meditation,
      tone: 'meditation' as const,
    },
    {
      columns: toWeekColumns(weeks, ({ workoutsCompleted, workoutsPlanned }) => ({
        actual: workoutsCompleted,
        value: workoutsPlanned > 0 ? `${workoutsCompleted} of ${workoutsPlanned}` : String(workoutsCompleted),
      })),
      module: 'FITNESS' as const,
      note: toWorkoutNote(review),
      title: monthlyReviewText.workouts,
      tone: 'fitness' as const,
    },
    {
      columns: recentMonthsFinance.map(({ confirmedExpenses, month: id }) => ({
        actual: confirmedExpenses.amountMinor,
        id,
        label: new Date(`${id}-01T00:00`).toLocaleDateString('en-GB', { month: 'short' }),
        value: formatAmount(confirmedExpenses.amountMinor, confirmedExpenses.currency),
      })),
      module: 'FINANCE' as const,
      note: toExpensesNote(recentMonthsFinance),
      title: `${monthlyReviewText.expenses}, ${review.confirmedExpenses.currency}`,
      tone: 'finance' as const,
    },
  ].filter(({ module }) => isEnabled(module))
}
