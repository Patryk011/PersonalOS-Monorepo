import type { IForecast } from '@hooks/api/savingsGoals/useSavings/useSavings.types'

export interface IMonthsBarProps {
  amount: string
  forecast: IForecast
  longest: number
  title: string
}
