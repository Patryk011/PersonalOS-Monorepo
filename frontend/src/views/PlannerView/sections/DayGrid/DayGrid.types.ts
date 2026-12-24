import type { TPlanItem, TTask } from '@hooks/usePlanner/usePlanner.types'

import type { THandleItemAction } from '../../PlannerView.types'

export interface IDayGridProps {
  draggedTask?: TTask
  isToday: boolean
  items: ReadonlyArray<TPlanItem>
  now: string
  onDropTask: (task: TTask, startTime: string) => void
  onItemAction: THandleItemAction
}

export interface IPlacedItem {
  column: number
  columns: number
  endMinute: number
  item: TPlanItem
  startMinute: number
}
