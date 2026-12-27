import { Typography } from '@atoms/Typography/Typography'

import { PointLabel } from '../PointLabel/PointLabel'
import type { IDotChartProps } from './DotChart.types'
import { toScale } from './DotChart.utils'
import { dotVariants } from './DotChart.variants'

import styles from './DotChart.module.scss'

export const DotChart = ({ points, unit }: IDotChartProps) => {
  const { lines, toPercent } = toScale(points.map(({ value }) => value))

  return (
    <div className={styles.dotChart}>
      <div aria-hidden="true" className={styles.lines}>
        {lines.map((line) => (
          <div className={styles.line} key={line} style={{ bottom: `${toPercent(line)}%` }}>
            <Typography className={styles.label} hasTabularNumbers tone="secondary" variant="bodySm">
              {[line, unit].filter((part) => part !== undefined).join(' ')}
            </Typography>
          </div>
        ))}
      </div>
      <ol className={styles.points}>
        {points.map(({ date, id, isPlanned, value }) => (
          <li className={styles.point} key={id}>
            <div aria-hidden="true" className={styles.plot}>
              <div className={dotVariants({ isPlanned })} style={{ bottom: `${toPercent(value)}%` }} />
            </div>
            <PointLabel date={date} isPlanned={isPlanned} value={value} />
          </li>
        ))}
      </ol>
    </div>
  )
}
