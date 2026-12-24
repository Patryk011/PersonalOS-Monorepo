import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

export interface IDayGridProps {
  isToday: boolean
  items: ReadonlyArray<TPlanItem>
}

export interface IPlacedItem {
  column: number
  columns: number
  endMinute: number
  item: TPlanItem
  startMinute: number
}
