import type { TNewTask } from '@hooks/usePlanner/usePlanner.types'

export interface IAddTaskDialogProps {
  isOpen: boolean
  onAdd: (task: TNewTask) => Promise<void>
  onClose: () => void
}
