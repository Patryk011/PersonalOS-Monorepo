import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

export interface IDeleteItemDialogProps {
  item?: TPlanItem
  onClose: () => void
  onDelete: (itemId: string) => Promise<void>
}
