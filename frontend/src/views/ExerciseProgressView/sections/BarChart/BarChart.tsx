import { PlanBar } from '@atoms/PlanBar/PlanBar'

import { PointLabel } from '../PointLabel/PointLabel'
import type { IBarChartProps } from './BarChart.types'

import styles from './BarChart.module.scss'

export const BarChart = ({ points }: IBarChartProps) => {
  const highest = Math.max(...points.map(({ value }) => value), 1)

  return (
    <ol className={styles.barChart}>
      {points.map(({ date, id, isPlanned, value }) => (
        <li className={styles.point} key={id}>
          <div className={styles.plot}>
            <div className={styles.bar} style={{ height: `${(value / highest) * 100}%` }}>
              <PlanBar actualPercent={isPlanned ? 0 : 100} direction="upward" tone="fitness" />
            </div>
          </div>
          <PointLabel date={date} isPlanned={isPlanned} value={value} />
        </li>
      ))}
    </ol>
  )
}
