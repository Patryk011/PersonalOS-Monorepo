import { toDataAttributes } from '@utils/toDataAttributes/toDataAttributes'

import { Typography } from '@ui/Typography/Typography'

import type { IPlanMarkProps } from './PlanMark.types'

import styles from './PlanMark.module.scss'

export const PlanMark = ({ children, kind, tone }: IPlanMarkProps) => (
  <span className={styles.planMark}>
    <span {...toDataAttributes({ kind, tone })} aria-hidden="true" className={styles.swatch} />
    <Typography hasTabularNumbers variant="labelSm">
      {children}
    </Typography>
  </span>
)
