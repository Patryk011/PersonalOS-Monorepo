import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'

import type { ISavedSessionInput } from './SavedSession.types'

export const toSavedText = ({ session, timeZone, today }: ISavedSessionInput) => {
  const { actualSeconds, endedAt, startedAt } = session
  const [start, end] = [startedAt, endedAt ?? startedAt].map((moment) => toHour(Date.parse(moment), timeZone))
  const total = today.reduce((sum, entry) => sum + entry.actualSeconds, 0)
  return `${formatDuration(actualSeconds)}, ${start}–${end}. That makes ${formatDuration(total)} today.`
}
