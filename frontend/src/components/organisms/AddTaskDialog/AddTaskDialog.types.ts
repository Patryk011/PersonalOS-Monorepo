import type { TNewTask } from '@hooks/usePlanner/usePlanner.types'

import type { addTaskMessages } from './AddTaskDialog.messages'

export interface IAddTaskDialogProps {
  id: string
  isOpen: boolean
  messages?: Partial<typeof addTaskMessages>
  onAdd: (task: TNewTask) => Promise<void>
  onClose: () => void
}
