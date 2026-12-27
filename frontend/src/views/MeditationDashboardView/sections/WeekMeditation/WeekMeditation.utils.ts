import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IMeditationDay } from '@hooks/useMeditation/useMeditation.types'

import type { IWeekMeditationProps } from './WeekMeditation.types'

const toSkippedText = (days: ReadonlyArray<IMeditationDay>) => {
  const [first, ...others] = days.flatMap(({ date, entries }) =>
    entries.filter(({ kind }) => kind === 'skipped').map(({ timeOfDay }) => ({ date, timeOfDay })),
  )
  if (!first) {
    return ''
  }
  if (others.length > 0) {
    return ` ${others.length + 1} sessions were skipped.`
  }
  const weekday = new Date(`${first.date}T00:00`).toLocaleDateString('en-GB', { weekday: 'long' })
  return ` ${weekday} ${first.timeOfDay.toLowerCase()} was skipped.`
}

export const toWeekText = ({ days, overview: { weekActualSeconds, weekCompletedSessions } }: IWeekMeditationProps) => {
  const sessions = weekCompletedSessions === 1 ? 'session' : 'sessions'
  return `${weekCompletedSessions} ${sessions}, ${formatDuration(weekActualSeconds)}.${toSkippedText(days)}`
}
