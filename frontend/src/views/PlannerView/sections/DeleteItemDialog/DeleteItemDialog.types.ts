import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export interface IDeleteItemDialogProps {
  item?: TPlanItem
  onClose: () => void
  onDelete: (item: Pick<TPlanItem, 'id'>) => Promise<unknown>
}
