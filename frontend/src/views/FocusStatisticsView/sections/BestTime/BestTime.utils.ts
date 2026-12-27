import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toTime } from '@utils/toTime/toTime'

import { bestHours, mostLabels, usualHours } from './BestTime.consts'
import type { TBestTimeProps } from './BestTime.types'

type THours = TBestTimeProps['hours']

const sumActual = (hours: THours) => hours.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)

const findFocused = (hours: THours) => {
  const focused = hours.filter(({ actualSeconds }) => actualSeconds > 0).map(({ hour }) => hour)
  return { first: Math.min(...focused), last: Math.max(...focused) }
}

export const toBestTimeText = (hours: THours) => {
  const best = hours
    .map((_, index) => hours.slice(index, index + bestHours))
    .reduce((longest, next) => (sumActual(next) > sumActual(longest) ? next : longest))
  const percent = Math.round((sumActual(best) / sumActual(hours)) * 100)
  const { first, last } = findFocused(best)
  return `${percent}% of your focus happens from ${toTime(first * 60)} to ${toTime((last + 1) * 60)}.`
}

export const toBars = (hours: THours) => {
  const focused = findFocused(hours)
  const first = Math.min(usualHours.first, focused.first)
  const length = Math.max(usualHours.last, focused.last) - first + 1
  const labelStep = Math.ceil(length / mostLabels)
  const count = labelStep * Math.ceil(length / labelStep)
  const start = Math.min(first, hours.length - count)
  const longest = Math.max(...hours.map(({ actualSeconds }) => actualSeconds))
  const bars = hours.slice(start, start + count).map(({ actualSeconds, hour }) => ({
    duration: formatDuration(actualSeconds),
    heightPercent: (actualSeconds / longest) * 100,
    hour,
    time: toTime(hour * 60),
  }))
  return { bars, labels: bars.filter((_, index) => index % labelStep === 0).map(({ time }) => time) }
}
