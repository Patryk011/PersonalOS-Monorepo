import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IWeekChartProps } from './WeekChart.types'

type TProgress = IWeekChartProps['progress']

export const toWeekText = ({
  weekActualSeconds,
  weekPlannedSeconds,
}: Pick<TProgress, 'weekActualSeconds' | 'weekPlannedSeconds'>) => {
  const actual = formatDuration(weekActualSeconds)
  if (weekPlannedSeconds === 0) {
    return `${actual}, nothing planned.`
  }
  const percent = Math.round((weekActualSeconds / weekPlannedSeconds) * 100)
  return `${actual} of ${formatDuration(weekPlannedSeconds)} planned, ${percent}%.`
}

export const toColumns = ({ days, today }: Pick<TProgress, 'days' | 'today'>) => {
  const week = days.slice(-7)
  const longest = Math.max(...week.flatMap(({ actualSeconds, plannedSeconds }) => [actualSeconds, plannedSeconds]), 1)
  return week.map(({ actualSeconds, date, plannedSeconds }) => {
    const total = Math.max(actualSeconds, plannedSeconds)
    const isFuture = date > today
    return {
      actualPercent: (actualSeconds / (total || 1)) * 100,
      date,
      duration: formatDuration(isFuture ? plannedSeconds : actualSeconds),
      heightPercent: (total / longest) * 100,
      kind: isFuture ? 'Planned' : 'Actual',
      name: new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'short' }),
    }
  })
}
