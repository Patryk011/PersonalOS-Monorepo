import type { IPlanBarProps } from './PlanBar.types'
import { planBarVariants } from './PlanBar.variants'

import styles from './PlanBar.module.scss'

export const PlanBar = ({ actualPercent, direction = 'horizontal', isSkipped, tone }: IPlanBarProps) => (
  <div aria-hidden="true" className={planBarVariants({ direction, isSkipped, tone })}>
    <div
      className={styles.actual}
      style={{ [direction === 'vertical' ? 'height' : 'width']: `${Math.min(actualPercent, 100)}%` }}
    />
  </div>
)
