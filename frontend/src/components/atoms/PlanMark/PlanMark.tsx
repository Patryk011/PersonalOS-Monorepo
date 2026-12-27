import { Typography } from '@atoms/Typography/Typography'

import type { IPlanMarkProps } from './PlanMark.types'
import { swatchVariants } from './PlanMark.variants'

import styles from './PlanMark.module.scss'

export const PlanMark = ({ children, kind, size, tone }: IPlanMarkProps) => (
  <span className={styles.planMark}>
    <span aria-hidden="true" className={swatchVariants({ kind, size, tone })} />
    {children && (
      <Typography className={styles.text} hasTabularNumbers variant="labelSm">
        {children}
      </Typography>
    )}
  </span>
)
