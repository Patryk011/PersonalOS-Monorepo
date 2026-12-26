import type { TSchemas } from '@services/api/api.types'

export type TPlanItem = TSchemas['PlanItemResponse']

export type TPlanOverlap = TSchemas['PlanOverlapResponse']

export type TTask = TSchemas['TaskResponse']

export type TNewPlanItem = TSchemas['CreatePlanItemRequest']

export type TPlanItemChange = TSchemas['UpdatePlanItemRequest']

export type TNewPlanImport = TSchemas['ImportPlanItemsRequest']

export type TPlanImportResult = TSchemas['ImportPlanItemsResponse']

export type TNewTask = TSchemas['CreateTaskRequest']
