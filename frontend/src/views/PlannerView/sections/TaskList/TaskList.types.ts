import type { TTask } from '@hooks/usePlanner/usePlanner.types'

export interface ITaskListProps {
  draggedTask?: TTask
  onAdd: () => void
  onDrag: (task?: TTask) => void
  onSchedule: (task: TTask) => void
  tasks: ReadonlyArray<TTask>
}
