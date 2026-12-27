import { meditationStatusText } from './toMeditationStatus.consts'
import type { IMeditationState } from './toMeditationStatus.types'

export const toMeditationStatus = (entry?: IMeditationState) => {
  if (!entry) {
    return meditationStatusText.none
  }
  if (entry.kind === 'skipped') {
    return meditationStatusText.skipped
  }
  if (entry.isRunning) {
    return meditationStatusText.running
  }
  return `${entry.kind === 'actual' ? 'Done' : 'Planned'} at ${entry.startTime}`
}
