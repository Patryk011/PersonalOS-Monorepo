import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

import type { THandleItemAction } from '../../PlannerView.types'

export interface IDayGridProps {
  isToday: boolean
  items: ReadonlyArray<TPlanItem>
  now: string
  onItemAction: THandleItemAction
}

export interface IPlacedItem {
  column: number
  columns: number
  endMinute: number
  item: TPlanItem
  startMinute: number
}
