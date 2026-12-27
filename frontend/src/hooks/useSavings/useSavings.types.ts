import type { TSchemas } from '@services/api/api.types'

export type TContribution = TSchemas['SavingsContributionResponse']

export type TGoal = TSchemas['SavingsGoalResponse']

export interface IForecast {
  count: number
  first: Date
  last: Date
}

export interface IContributionValues {
  amountMinor: number
  clientId: string
  confirmed: boolean
  date: string
}

export interface IGoalValues {
  monthlyPlanMinor: number
  name: string
  targetAmountMinor: number
  targetDate: string
}
