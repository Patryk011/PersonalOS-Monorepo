import type { TFocusSession } from './useFocusSessions.types'

export const resultByStatus: Record<TFocusSession['status'], string> = {
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  ENDED_EARLY: 'Ended early',
  PAUSED: 'Paused',
  RUNNING: 'Running',
}
