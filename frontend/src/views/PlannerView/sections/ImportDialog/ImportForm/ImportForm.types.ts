import type { TNewPlanImport } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export type TImportPeriod = 'day' | 'month' | 'week' | 'year'

export type TImportItem = TNewPlanImport['items'][number]

export type TPlanColumn = 'date' | 'details' | 'end' | 'start' | 'title' | 'type'

export interface IDateRange {
  from: Date
  to: Date
}

export interface ISheetPlan {
  items: Array<TImportItem>
  outsideCount: number
  problems: Array<string>
}
