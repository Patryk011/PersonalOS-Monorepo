import type { IDaySummaryRow } from './DaySummary.types'

export const daySummaryRows: ReadonlyArray<IDaySummaryRow> = [
  { emptyText: 'No sessions yet', icon: 'timer', label: 'Focus', tone: 'focus' },
  { emptyText: 'No sessions yet', icon: 'flower-2', label: 'Meditation', tone: 'meditation' },
  { emptyText: 'Nothing planned', icon: 'dumbbell', label: 'Workout', tone: 'fitness' },
  { emptyText: 'Nothing planned', icon: 'wallet', label: 'Next payment', tone: 'finance' },
]

export const daySummaryTitle = 'Today so far'
