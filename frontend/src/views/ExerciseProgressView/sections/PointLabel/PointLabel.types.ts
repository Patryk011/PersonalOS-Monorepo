export interface IChartPoint {
  date: string
  id: string
  value: number
}

export type TPointLabelProps = Omit<IChartPoint, 'id'>
