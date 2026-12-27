import type { IPlanBarProps } from './PlanBar.types'
import { planBarVariants } from './PlanBar.variants'

import styles from './PlanBar.module.scss'

export const PlanBar = ({
  actualPercent,
  direction = 'horizontal',
  isSkipped,
  limitPercent,
  size,
  tone,
}: IPlanBarProps) => (
  <div aria-hidden="true" className={planBarVariants({ direction, isSkipped, size, tone })}>
    <div
      className={styles.actual}
      style={{ [direction === 'horizontal' ? 'width' : 'height']: `${Math.min(actualPercent, 100)}%` }}
    />
    {limitPercent !== undefined && <div className={styles.limit} style={{ left: `${limitPercent}%` }} />}
  </div>
)
