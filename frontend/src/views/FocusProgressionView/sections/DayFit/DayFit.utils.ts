import { formatDuration } from '@utils/formatDuration/formatDuration'

import { dayFitText, daySeconds, sleepSeconds } from './DayFit.consts'
import type { IDayFitProps, IDayPart, TDaySettings } from './DayFit.types'

export const toDayParts = (focusSeconds: number, settings: TDaySettings) => {
  const breakCount = Math.ceil(focusSeconds / settings.focusWorkSeconds) - 1
  const meditationCount = settings.enabledModules.includes('MEDITATION') ? 2 : 0
  const allParts: ReadonlyArray<IDayPart> = [
    { name: 'Sleep', seconds: sleepSeconds },
    { name: 'Focus', seconds: focusSeconds, tone: 'focus' },
    { name: 'Breaks', seconds: breakCount * settings.focusBreakSeconds },
    { name: 'Meditation', seconds: meditationCount * settings.meditationDurationSeconds, tone: 'meditation' },
  ]
  const parts = allParts.filter(({ seconds }) => seconds > 0)
  const left = daySeconds - parts.reduce((sum, { seconds }) => sum + seconds, 0)
  return {
    left: Math.max(left, 0),
    note: parts.map(({ name, seconds }) => `${name} ${formatDuration(seconds)}`).join(', '),
    parts,
  }
}

export const toFits = ({ days, peakDaySeconds, settings }: Omit<IDayFitProps, 'onPeakChange'>) => {
  const longest = days.toSorted((first, second) => second.seconds - first.seconds).slice(0, 1)
  return [...longest, { name: dayFitText.peak, seconds: peakDaySeconds ?? 0 }]
    .filter(({ seconds }) => seconds > 0)
    .map(({ name, seconds }) => ({
      ...toDayParts(seconds, settings),
      name,
      title: `${name}, ${formatDuration(seconds)}`,
    }))
}
