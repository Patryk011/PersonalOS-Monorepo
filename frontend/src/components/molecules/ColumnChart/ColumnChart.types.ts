import type { TModuleTone } from '@atoms/Icon/Icon.types'

export interface IColumn {
  actual: number
  id: string
  label: string
  planned?: number
  value: string
}

export interface IColumnChartProps {
  columns: ReadonlyArray<IColumn>
  tone: TModuleTone
}
