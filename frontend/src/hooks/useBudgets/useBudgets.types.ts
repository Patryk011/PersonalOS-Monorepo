import type { TSchemas } from '@services/api/api.types'

export type TBudget = TSchemas['CategoryBudgetStatusResponse']

export interface IBudgetValues {
  limitMinor: number
  name: string
}
