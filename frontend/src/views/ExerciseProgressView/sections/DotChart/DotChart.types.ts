import type { IChartPoint } from '../PointLabel/PointLabel.types'

export interface IDotChartProps {
  points: ReadonlyArray<IChartPoint>
  unit?: string
}
