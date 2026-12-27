import type { TSchemas } from '@api/api.types'

export type TBudget = TSchemas['CategoryBudgetStatusResponse']

export interface IBudgetValues {
  limitMinor: number
  name: string
}

export interface IBudgetChange extends IBudgetValues {
  budget: TBudget
}
