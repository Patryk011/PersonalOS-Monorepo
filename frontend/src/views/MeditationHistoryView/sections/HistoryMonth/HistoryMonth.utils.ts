import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { IMeditationDay } from '@hooks/useMeditation/useMeditation.types'

export const toMonthText = (days: ReadonlyArray<IMeditationDay>, today: string) => {
  const done = days.flatMap(({ entries }) => entries).filter(({ kind }) => kind === 'actual')
  const seconds = done.reduce((sum, { actualSeconds }) => sum + actualSeconds, 0)
  const sessions = done.length === 1 ? 'session' : 'sessions'
  const soFar = days.some(({ date }) => date === today) ? ' so far' : ''
  return `${done.length} ${sessions}${soFar}, ${formatDuration(seconds)}`
}
