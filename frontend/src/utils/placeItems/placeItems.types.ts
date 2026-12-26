import type { TSchemas } from '@services/api/api.types'

export interface IPlacedItem {
  column: number
  columns: number
  endMinute: number
  item: TSchemas['PlanItemResponse']
  startMinute: number
}
