import type { TSchemas } from '@api/api.types'

export interface IPlacedItem {
  column: number
  columns: number
  endMinute: number
  item: TSchemas['PlanItemResponse']
  startMinute: number
}
