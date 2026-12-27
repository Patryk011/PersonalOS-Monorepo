import type { TNewPlanItem, TPlanItem, TPlanItemChange } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import type { TItemEditor } from '../../PlannerView.types'

export interface IItemDialogProps {
  date: string
  defaultStart: string
  editor?: TItemEditor
  onAdd: (item: TNewPlanItem) => Promise<unknown>
  onChange: (change: Pick<TPlanItem, 'id'> & TPlanItemChange) => Promise<unknown>
  onClose: () => void
}
