import type { TPriority } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

export const prioritiesText = {
  empty: 'Up to three things for today will show here.',
  title: 'Top priorities',
}

export const priorityStatusText: Record<TPriority['status'], string> = {
  DONE: 'Done',
  IN_PROGRESS: 'In progress',
  OPEN: 'Open',
  SKIPPED: 'Skipped',
}
