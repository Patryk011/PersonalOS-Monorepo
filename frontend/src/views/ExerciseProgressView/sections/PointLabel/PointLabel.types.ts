export interface IChartPoint {
  date: string
  id: string
  isPlanned?: boolean
  value: number
}

export type TPointLabelProps = Omit<IChartPoint, 'id'>
