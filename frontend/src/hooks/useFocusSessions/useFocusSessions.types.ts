import type { TSchemas } from '@services/api/api.types'

export type TFocusSession = TSchemas['FocusSessionResponse']

export type TFocusDay = TSchemas['FocusDayStatResponse']

export type TPlanItem = TSchemas['PlanItemResponse']

export type TTask = TSchemas['TaskResponse']

export type TNewFocusSession = TSchemas['LogManualFocusSessionRequest']

export type TFocusSessionChange = TSchemas['UpdateFocusSessionRequest']

export interface IFocusSessions {
  days: ReadonlyArray<TFocusDay>
  planItems: ReadonlyArray<TPlanItem>
  sessions: ReadonlyArray<TFocusSession>
  tasks: ReadonlyArray<TTask>
}
