import type { TSchemas } from '@api/api.types'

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

export interface IContributionChange extends IContributionValues {
  contribution: TContribution
}

export interface IGoalChange extends IGoalValues {
  id: string
}
