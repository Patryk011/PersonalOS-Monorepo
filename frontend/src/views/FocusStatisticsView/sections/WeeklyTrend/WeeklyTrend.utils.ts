import { formatDuration } from '@utils/formatDuration/formatDuration'

import { trendWeeks } from './WeeklyTrend.consts'
import type { TWeeklyTrendProps } from './WeeklyTrend.types'

type TDays = TWeeklyTrendProps['days']

const toRange = (from: string, to: string) => {
  const [first, last] = [from, to].map((date) => {
    const day = new Date(`${date}T00:00`)
    return { day: day.getDate(), month: day.toLocaleDateString('en-GB', { month: 'short' }) }
  })
  const start = first?.month === last?.month ? first?.day : `${first?.day} ${first?.month}`
  return `${start}–${last?.day} ${last?.month}`
}

const sumActual = (days: TDays) => days.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)

export const toTrendText = (days: TDays) =>
  `Last week you averaged ${formatDuration(sumActual(days.slice(-14, -7)) / 7)} a day.`

export const toTrend = (days: TDays) => {
  const weeks = Array.from({ length: trendWeeks }, (_, index) => {
    const start = days.length - 7 * (trendWeeks - index)
    const week = days.slice(start, start + 7)
    const actual = sumActual(week)
    const [from = '', to = from] = [week.at(0)?.date, week.at(-1)?.date]
    return {
      actual,
      from,
      range: toRange(from, to),
      total: Math.max(
        actual,
        week.reduce((sum, { plannedSeconds }) => sum + plannedSeconds, 0),
      ),
    }
  })
  const longest = Math.max(...weeks.map(({ total }) => total), 1)
  return weeks.map(({ actual, from, range, total }) => ({
    actualPercent: (actual / (total || 1)) * 100,
    duration: `Actual ${formatDuration(actual)}`,
    from,
    range,
    widthPercent: (total / longest) * 100,
  }))
}
