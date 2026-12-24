import type { TNewPlanItem } from '@hooks/usePlanner/usePlanner.types'

import type { TItemEditor } from '../../../PlannerView.types'

export type TItemDraft = Pick<TNewPlanItem, 'date' | 'durationSeconds' | 'startTime' | 'title' | 'type'>

export interface IItemFormProps {
  initialDraft: TItemDraft
  kind: TItemEditor['kind']
  onClose: () => void
  onSave: (draft: TItemDraft) => Promise<void>
  submitLabel: string
}
