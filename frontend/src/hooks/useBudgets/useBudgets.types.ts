import type { TSchemas } from '@api/api.types'

export type TBudget = TSchemas['CategoryBudgetStatusResponse']

export interface IBudgetValues {
  limitMinor: number
  name: string
}
