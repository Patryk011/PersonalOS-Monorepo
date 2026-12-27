import { formatDuration } from '@utils/formatDuration/formatDuration'

import { resultByStatus } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.consts'
import type { IRecentSession } from '@hooks/useFocusTimer/useFocusTimer.types'

export const toRecentDetail = (
  { actualSeconds, date, status }: Pick<IRecentSession, 'actualSeconds' | 'date' | 'status'>,
  today: string,
) => {
  const weekday = new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'long' })
  return [
    `Actual ${formatDuration(actualSeconds)}`,
    resultByStatus[status].toLowerCase(),
    ...(date === today ? [] : [weekday]),
  ].join(', ')
}
