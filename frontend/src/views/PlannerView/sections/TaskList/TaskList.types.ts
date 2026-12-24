import type { TTask } from '@hooks/usePlanner/usePlanner.types'

export interface ITaskListProps {
  onAdd: () => void
  onSchedule: (task: TTask) => void
  tasks: ReadonlyArray<TTask>
}
