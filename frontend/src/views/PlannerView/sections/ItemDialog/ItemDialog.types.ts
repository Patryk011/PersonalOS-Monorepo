import type { TNewPlanItem, TPlanItemChange } from '@hooks/usePlanner/usePlanner.types'

import type { TItemEditor } from '../../PlannerView.types'

export interface IItemDialogProps {
  date: string
  defaultStart: string
  editor?: TItemEditor
  onAdd: (item: TNewPlanItem) => Promise<void>
  onChange: (itemId: string, change: TPlanItemChange) => Promise<void>
  onClose: () => void
}
