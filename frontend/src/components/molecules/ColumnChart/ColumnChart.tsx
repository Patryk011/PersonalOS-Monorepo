import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import type { IColumnChartProps } from './ColumnChart.types'
import { toBars } from './ColumnChart.utils'

import styles from './ColumnChart.module.scss'

export const ColumnChart = ({ columns, tone }: IColumnChartProps) => (
  <ol className={styles.chart}>
    {toBars(columns).map(({ actualPercent, heightPercent, id, label, value }) => (
      <li key={id}>
        <div className={styles.plot}>
          {heightPercent > 0 && (
            <div className={styles.bar} style={{ height: `${heightPercent}%` }}>
              <PlanBar actualPercent={actualPercent} direction="upward" tone={tone} />
            </div>
          )}
        </div>
        <Typography as="p" variant="labelSm">
          {label}
        </Typography>
        <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
          {value}
        </Typography>
      </li>
    ))}
  </ol>
)
