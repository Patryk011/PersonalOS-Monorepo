import type { TPriority } from '@hooks/useDashboard/useDashboard.types'

export interface IPrioritiesProps {
  onToggle: (priority: TPriority) => void
  priorities: ReadonlyArray<TPriority>
}
