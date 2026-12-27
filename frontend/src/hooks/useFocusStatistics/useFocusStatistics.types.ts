import type { TSchemas } from '@services/api/api.types'

export interface IFocusStatistics {
  days: ReadonlyArray<TSchemas['FocusDayStatResponse']>
  from: string
  hours: ReadonlyArray<TSchemas['FocusHourStatResponse']>
  today: string
}
