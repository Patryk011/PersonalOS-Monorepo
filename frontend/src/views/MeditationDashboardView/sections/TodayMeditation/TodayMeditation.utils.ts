import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toMeditationStatus } from '@utils/toMeditationStatus/toMeditationStatus'

import type { IMeditationEntry } from '@hooks/useMeditation/useMeditation.types'

export const toHalfText = (entry?: IMeditationEntry) => {
  const status = toMeditationStatus(entry)
  if (!entry || entry.isRunning || entry.kind === 'skipped') {
    return status
  }
  return `${status}, ${formatDuration(entry.kind === 'actual' ? entry.actualSeconds : entry.plannedSeconds)}`
}
