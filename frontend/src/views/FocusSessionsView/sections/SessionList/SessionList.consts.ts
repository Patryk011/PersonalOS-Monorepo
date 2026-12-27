import type { TFocusSession } from '@hooks/useFocusSessions/useFocusSessions.types'

export const sessionListText = {
  actual: 'Actual',
  edit: 'Edit',
  noTask: 'No task',
  planned: 'Planned',
  result: 'Result',
  start: 'Start',
  task: 'Task',
}

export const resultByStatus: Record<TFocusSession['status'], string> = {
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  ENDED_EARLY: 'Ended early',
  PAUSED: 'Paused',
  RUNNING: 'Running',
}
