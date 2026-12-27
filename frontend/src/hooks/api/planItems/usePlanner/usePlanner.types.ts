import type { TSchemas } from '@api/api.types'

export type TPlanItem = TSchemas['PlanItemResponse']

export type TPlanOverlap = TSchemas['PlanOverlapResponse']

export type TTask = TSchemas['TaskResponse']

export type TNewPlanItem = TSchemas['CreatePlanItemRequest']

export type TPlanItemChange = TSchemas['UpdatePlanItemRequest']

export type TNewPlanImport = TSchemas['ImportPlanItemsRequest']

export type TPlanImportResult = TSchemas['ImportPlanItemsResponse']

export type TNewTask = TSchemas['CreateTaskRequest']

export interface IPlanner {
  items: Array<TPlanItem>
  overlaps: Array<TPlanOverlap>
  tasks: Array<TTask>
}

export type TWrittenItem = Omit<TNewPlanItem, 'date'>

export interface INewPlanItems {
  items: ReadonlyArray<TWrittenItem>
  onSaved: (left: ReadonlyArray<TWrittenItem>) => void
}
