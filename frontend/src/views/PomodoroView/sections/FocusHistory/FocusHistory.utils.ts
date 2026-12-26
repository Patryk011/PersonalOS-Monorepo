import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IFocusProgress } from '@hooks/useFocusTimer/useFocusTimer.types'

import { levels, levelSeconds, monthLabelColumns } from './FocusHistory.consts'
import type { TLevel } from './FocusHistory.types'

type TDays = IFocusProgress['days']

const toName = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', options)

export const toLevel = (seconds: number): TLevel =>
  seconds > 0 ? (levels[Math.floor(seconds / levelSeconds) + 1] ?? 4) : 0

export const toWeekdays = (days: TDays) =>
  days.slice(0, 7).map(({ date }, index) => ({ date, name: index % 2 === 0 ? toName(date, { weekday: 'short' }) : '' }))

export const toMonths = (days: TDays) =>
  days
    .filter((_, index) => index % 7 === 0)
    .map(({ date }, index) => ({ column: index + 1, month: toName(date, { month: 'short' }) }))
    .filter(({ month }, index, weeks) => month !== weeks[index - 1]?.month)
    .filter(({ column }, index, months) => (months[index + 1]?.column ?? Infinity) - column >= monthLabelColumns)

export const toSummary = (days: TDays, today: string) => {
  const past = days.filter(({ date }) => date <= today)
  const focused = past.filter(({ actualSeconds }) => actualSeconds > 0)
  const total = focused.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)
  return `${formatDuration(total)} of focus on ${focused.length} of ${past.length} days.`
}
