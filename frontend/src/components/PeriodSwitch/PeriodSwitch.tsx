import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import type { IPeriodSwitchProps } from './PeriodSwitch.types'

import styles from './PeriodSwitch.module.scss'

export const PeriodSwitch = ({ nextHref, nextLabel, previousHref, previousLabel, title }: IPeriodSwitchProps) => (
  <div className={styles.periodSwitch}>
    <Button href={previousHref} icon="chevron-left" isIconOnly variant="ghost">
      {previousLabel}
    </Button>
    <Typography as="h2" variant="headingMd">
      {title}
    </Typography>
    <Button href={nextHref} icon="chevron-right" isIconOnly variant="ghost">
      {nextLabel}
    </Button>
  </div>
)
