import type { TPriority } from '@hooks/api/dashboard/useDashboard/useDashboard.types'

export interface IPrioritiesProps {
  onToggle: (priority: TPriority) => void
  priorities: ReadonlyArray<TPriority>
}
