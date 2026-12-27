import type { IForecast } from '@hooks/useSavings/useSavings.types'

export interface IMonthsBarProps {
  amount: string
  forecast: IForecast
  longest: number
  title: string
}
